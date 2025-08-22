# Database Migration Instructions

## Step 1: Run the Budget Migration

1. Go to your Supabase dashboard: https://supabase.com/dashboard
2. Select your project
3. Go to **SQL Editor**
4. Click **New query**
5. Copy and paste the entire content from `supabase/migrations/002_add_budgets.sql`
6. Click **Run** to execute the migration

## Step 2: Verify Migration

After running the migration, verify these tables exist:
- `budgets` table with all columns
- `expenses` table now has `budget_id` column
- Indexes are created
- Functions are available

## Step 3: Test the Migration

You can test the migration by running this query:

```sql
-- Check if budgets table exists
SELECT * FROM budgets LIMIT 0;

-- Check if expenses table has budget_id column
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'expenses' AND column_name = 'budget_id';

-- Test the helper functions
SELECT calculate_budget_spending('00000000-0000-0000-0000-000000000000');
SELECT get_budget_status('00000000-0000-0000-0000-000000000000');
```

## Migration Content

```sql
-- Add budgets table
CREATE TABLE budgets (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  family_id UUID REFERENCES families(id) ON DELETE CASCADE,
  name VARCHAR(100) NOT NULL,
  amount DECIMAL(10,2) NOT NULL CHECK (amount > 0),
  category VARCHAR(50) NOT NULL,
  period VARCHAR(20) DEFAULT 'month' CHECK (period IN ('month', 'quarter', 'year')),
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  description TEXT,
  created_by TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add budget_id to expenses table
ALTER TABLE expenses ADD COLUMN budget_id UUID REFERENCES budgets(id) ON DELETE SET NULL;

-- Create indexes for budgets
CREATE INDEX idx_budgets_family_id ON budgets(family_id);
CREATE INDEX idx_budgets_category ON budgets(category);
CREATE INDEX idx_budgets_period ON budgets(period);
CREATE INDEX idx_expenses_budget_id ON expenses(budget_id);

-- Create trigger for budgets updated_at
CREATE TRIGGER update_budgets_updated_at
  BEFORE UPDATE ON budgets
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Function to calculate budget spending
CREATE OR REPLACE FUNCTION calculate_budget_spending(budget_id UUID)
RETURNS DECIMAL(10,2) AS $$
DECLARE
  total_spent DECIMAL(10,2);
BEGIN
  SELECT COALESCE(SUM(amount), 0)
  INTO total_spent
  FROM expenses
  WHERE expenses.budget_id = calculate_budget_spending.budget_id;
  
  RETURN total_spent;
END;
$$ LANGUAGE plpgsql;

-- Function to get budget status
CREATE OR REPLACE FUNCTION get_budget_status(budget_id UUID)
RETURNS VARCHAR(20) AS $$
DECLARE
  budget_amount DECIMAL(10,2);
  total_spent DECIMAL(10,2);
  percentage_used DECIMAL(5,2);
BEGIN
  -- Get budget amount
  SELECT amount INTO budget_amount
  FROM budgets
  WHERE id = budget_id;
  
  -- Get total spent
  SELECT calculate_budget_spending(budget_id) INTO total_spent;
  
  -- Calculate percentage
  percentage_used = (total_spent / budget_amount) * 100;
  
  -- Return status
  IF total_spent > budget_amount THEN
    RETURN 'overspent';
  ELSIF percentage_used >= 80 THEN
    RETURN 'warning';
  ELSE
    RETURN 'on-track';
  END IF;
END;
$$ LANGUAGE plpgsql;
```
