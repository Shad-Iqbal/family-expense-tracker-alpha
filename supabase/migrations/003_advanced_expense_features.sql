-- Enable storage extension for receipt uploads
CREATE EXTENSION IF NOT EXISTS "storage";

-- Create storage bucket for receipts
INSERT INTO storage.buckets (id, name, public) 
VALUES ('receipts', 'receipts', true)
ON CONFLICT (id) DO NOTHING;

-- Create recurring_expenses table
CREATE TABLE recurring_expenses (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  family_id UUID REFERENCES families(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  amount DECIMAL(10,2) NOT NULL CHECK (amount > 0),
  category VARCHAR(100) NOT NULL,
  description TEXT,
  frequency VARCHAR(20) NOT NULL CHECK (frequency IN ('daily', 'weekly', 'monthly', 'yearly')),
  interval INTEGER DEFAULT 1 CHECK (interval > 0),
  start_date DATE NOT NULL,
  end_date DATE,
  next_due_date DATE NOT NULL,
  is_active BOOLEAN DEFAULT true,
  split_type VARCHAR(20) DEFAULT 'equal' CHECK (split_type IN ('equal', 'percentage', 'fixed', 'individual')),
  split_data JSONB,
  created_by TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create expense_tags table for better tag management
CREATE TABLE expense_tags (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  family_id UUID REFERENCES families(id) ON DELETE CASCADE,
  name VARCHAR(50) NOT NULL,
  color VARCHAR(7) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(family_id, name)
);

-- Create expense_tag_relations table for many-to-many relationship
CREATE TABLE expense_tag_relations (
  expense_id UUID REFERENCES expenses(id) ON DELETE CASCADE,
  tag_id UUID REFERENCES expense_tags(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  PRIMARY KEY (expense_id, tag_id)
);

-- Create indexes for better performance
CREATE INDEX idx_recurring_expenses_family_id ON recurring_expenses(family_id);
CREATE INDEX idx_recurring_expenses_next_due_date ON recurring_expenses(next_due_date);
CREATE INDEX idx_recurring_expenses_is_active ON recurring_expenses(is_active);
CREATE INDEX idx_expense_tags_family_id ON expense_tags(family_id);
CREATE INDEX idx_expense_tag_relations_expense_id ON expense_tag_relations(expense_id);
CREATE INDEX idx_expense_tag_relations_tag_id ON expense_tag_relations(tag_id);

-- Function to calculate next due date for recurring expenses
CREATE OR REPLACE FUNCTION calculate_next_due_date(
  p_frequency VARCHAR(20),
  p_interval INTEGER,
  p_current_date DATE
)
RETURNS DATE AS $$
BEGIN
  CASE p_frequency
    WHEN 'daily' THEN
      RETURN p_current_date + (p_interval || ' days')::INTERVAL;
    WHEN 'weekly' THEN
      RETURN p_current_date + (p_interval || ' weeks')::INTERVAL;
    WHEN 'monthly' THEN
      RETURN p_current_date + (p_interval || ' months')::INTERVAL;
    WHEN 'yearly' THEN
      RETURN p_current_date + (p_interval || ' years')::INTERVAL;
    ELSE
      RAISE EXCEPTION 'Invalid frequency: %', p_frequency;
  END CASE;
END;
$$ LANGUAGE plpgsql;

-- Function to process recurring expenses
CREATE OR REPLACE FUNCTION process_recurring_expenses()
RETURNS INTEGER AS $$
DECLARE
  v_recurring RECORD;
  v_expense_id UUID;
  v_processed_count INTEGER := 0;
BEGIN
  -- Get all active recurring expenses that are due
  FOR v_recurring IN 
    SELECT * FROM recurring_expenses 
    WHERE is_active = true 
      AND next_due_date <= CURRENT_DATE
      AND (end_date IS NULL OR end_date >= CURRENT_DATE)
  LOOP
    -- Create the expense
    INSERT INTO expenses (
      family_id, amount, category, description, date, 
      paid_by, split_type, split_data, is_recurring, created_by
    ) VALUES (
      v_recurring.family_id, v_recurring.amount, v_recurring.category, 
      v_recurring.description, v_recurring.next_due_date,
      v_recurring.created_by, v_recurring.split_type, v_recurring.split_data,
      true, v_recurring.created_by
    ) RETURNING id INTO v_expense_id;

    -- Copy tags from recurring expense to new expense
    INSERT INTO expense_tag_relations (expense_id, tag_id)
    SELECT v_expense_id, tag_id
    FROM expense_tag_relations etr
    JOIN recurring_expenses re ON etr.expense_id = re.id
    WHERE re.id = v_recurring.id;

    -- Update next due date
    UPDATE recurring_expenses 
    SET next_due_date = calculate_next_due_date(
      v_recurring.frequency, 
      v_recurring.interval, 
      v_recurring.next_due_date
    )
    WHERE id = v_recurring.id;

    v_processed_count := v_processed_count + 1;
  END LOOP;

  RETURN v_processed_count;
END;
$$ LANGUAGE plpgsql;

-- Function to get expense with tags
CREATE OR REPLACE FUNCTION get_expense_with_tags(p_expense_id UUID)
RETURNS TABLE (
  id UUID,
  family_id UUID,
  amount DECIMAL(10,2),
  category VARCHAR(100),
  description TEXT,
  date DATE,
  paid_by TEXT,
  split_type VARCHAR(20),
  split_data JSONB,
  receipt_url TEXT,
  tags TEXT[],
  is_recurring BOOLEAN,
  created_by TEXT,
  created_at TIMESTAMP WITH TIME ZONE,
  updated_at TIMESTAMP WITH TIME ZONE
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    e.id,
    e.family_id,
    e.amount,
    e.category,
    e.description,
    e.date,
    e.paid_by,
    e.split_type,
    e.split_data,
    e.receipt_url,
    ARRAY_AGG(et.name) FILTER (WHERE et.name IS NOT NULL) as tags,
    e.is_recurring,
    e.created_by,
    e.created_at,
    e.updated_at
  FROM expenses e
  LEFT JOIN expense_tag_relations etr ON e.id = etr.expense_id
  LEFT JOIN expense_tags et ON etr.tag_id = et.id
  WHERE e.id = p_expense_id
  GROUP BY e.id, e.family_id, e.amount, e.category, e.description, e.date, 
           e.paid_by, e.split_type, e.split_data, e.receipt_url, e.is_recurring, 
           e.created_by, e.created_at, e.updated_at;
END;
$$ LANGUAGE plpgsql;

-- Function to search expenses by tags
CREATE OR REPLACE FUNCTION search_expenses_by_tags(
  p_family_id UUID,
  p_tags TEXT[]
)
RETURNS TABLE (
  id UUID,
  amount DECIMAL(10,2),
  category VARCHAR(100),
  description TEXT,
  date DATE,
  tags TEXT[]
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    e.id,
    e.amount,
    e.category,
    e.description,
    e.date,
    ARRAY_AGG(et.name) FILTER (WHERE et.name IS NOT NULL) as tags
  FROM expenses e
  LEFT JOIN expense_tag_relations etr ON e.id = etr.expense_id
  LEFT JOIN expense_tags et ON etr.tag_id = et.id
  WHERE e.family_id = p_family_id
    AND EXISTS (
      SELECT 1 FROM expense_tag_relations etr2
      JOIN expense_tags et2 ON etr2.tag_id = et2.id
      WHERE etr2.expense_id = e.id AND et2.name = ANY(p_tags)
    )
  GROUP BY e.id, e.amount, e.category, e.description, e.date;
END;
$$ LANGUAGE plpgsql;

-- Insert default tags for new families
CREATE OR REPLACE FUNCTION create_default_tags()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO expense_tags (family_id, name, color) VALUES
    (NEW.id, 'Important', '#EF4444'),
    (NEW.id, 'Work', '#3B82F6'),
    (NEW.id, 'Personal', '#10B981'),
    (NEW.id, 'Entertainment', '#F59E0B'),
    (NEW.id, 'Utilities', '#8B5CF6'),
    (NEW.id, 'Food', '#EC4899'),
    (NEW.id, 'Transport', '#06B6D4'),
    (NEW.id, 'Healthcare', '#84CC16');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER create_default_tags_trigger
  AFTER INSERT ON families
  FOR EACH ROW
  EXECUTE FUNCTION create_default_tags();

-- Create trigger for updated_at on recurring_expenses
CREATE TRIGGER update_recurring_expenses_updated_at
  BEFORE UPDATE ON recurring_expenses
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Row Level Security policies for new tables
ALTER TABLE recurring_expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE expense_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE expense_tag_relations ENABLE ROW LEVEL SECURITY;

-- RLS policies for recurring_expenses
CREATE POLICY "Users can view recurring expenses for their families" ON recurring_expenses
  FOR SELECT USING (
    family_id IN (
      SELECT family_id FROM family_members WHERE user_id = auth.jwt() ->> 'sub'
    )
  );

CREATE POLICY "Users can create recurring expenses for their families" ON recurring_expenses
  FOR INSERT WITH CHECK (
    family_id IN (
      SELECT family_id FROM family_members WHERE user_id = auth.jwt() ->> 'sub'
    )
  );

CREATE POLICY "Users can update recurring expenses they created" ON recurring_expenses
  FOR UPDATE USING (
    created_by = auth.jwt() ->> 'sub'
  );

CREATE POLICY "Users can delete recurring expenses they created" ON recurring_expenses
  FOR DELETE USING (
    created_by = auth.jwt() ->> 'sub'
  );

-- RLS policies for expense_tags
CREATE POLICY "Users can view tags for their families" ON expense_tags
  FOR SELECT USING (
    family_id IN (
      SELECT family_id FROM family_members WHERE user_id = auth.jwt() ->> 'sub'
    )
  );

CREATE POLICY "Users can manage tags for their families" ON expense_tags
  FOR ALL USING (
    family_id IN (
      SELECT family_id FROM family_members WHERE user_id = auth.jwt() ->> 'sub'
    )
  );

-- RLS policies for expense_tag_relations
CREATE POLICY "Users can view tag relations for their families" ON expense_tag_relations
  FOR SELECT USING (
    expense_id IN (
      SELECT e.id FROM expenses e
      JOIN family_members fm ON e.family_id = fm.family_id
      WHERE fm.user_id = auth.jwt() ->> 'sub'
    )
  );

CREATE POLICY "Users can manage tag relations for their expenses" ON expense_tag_relations
  FOR ALL USING (
    expense_id IN (
      SELECT e.id FROM expenses e
      JOIN family_members fm ON e.family_id = fm.family_id
      WHERE fm.user_id = auth.jwt() ->> 'sub'
    )
  );
