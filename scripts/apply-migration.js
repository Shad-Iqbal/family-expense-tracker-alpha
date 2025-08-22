const { createClient } = require('@supabase/supabase-js')
require('dotenv').config({ path: '.env.local' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Missing required environment variables')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseServiceKey)

async function applyMigration() {
  try {
    console.log('Applying expense splits migration...')
    
    // Create expense_splits table
    const { error: tableError } = await supabase.rpc('exec_sql', {
      sql: `
        -- Create expense_splits table to track how expenses are split among members
        CREATE TABLE IF NOT EXISTS expense_splits (
          id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
          expense_id UUID REFERENCES expenses(id) ON DELETE CASCADE,
          member_id UUID REFERENCES family_members(id) ON DELETE CASCADE,
          amount DECIMAL(10,2) NOT NULL CHECK (amount >= 0),
          percentage DECIMAL(5,2) NOT NULL CHECK (percentage >= 0 AND percentage <= 100),
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
          UNIQUE(expense_id, member_id)
        );

        -- Create indexes for better performance
        CREATE INDEX IF NOT EXISTS idx_expense_splits_expense_id ON expense_splits(expense_id);
        CREATE INDEX IF NOT EXISTS idx_expense_splits_member_id ON expense_splits(member_id);
      `
    })

    if (tableError) {
      console.error('Error creating table:', tableError)
      return
    }

    console.log('✅ Expense splits table created successfully')
    
    // Create the calculate_expense_splits function
    const { error: functionError } = await supabase.rpc('exec_sql', {
      sql: `
        CREATE OR REPLACE FUNCTION calculate_expense_splits(
          p_expense_id UUID,
          p_split_type VARCHAR(20),
          p_split_data JSONB
        )
        RETURNS VOID AS $$
        DECLARE
          v_expense RECORD;
          v_members RECORD;
          v_total_amount DECIMAL(10,2);
          v_member_count INTEGER;
          v_equal_amount DECIMAL(10,2);
          v_total_percentage DECIMAL(5,2) := 0;
          v_total_fixed DECIMAL(10,2) := 0;
          v_member_amount DECIMAL(10,2);
          v_member_percentage DECIMAL(5,2);
        BEGIN
          -- Get expense details
          SELECT * INTO v_expense FROM expenses WHERE id = p_expense_id;
          IF NOT FOUND THEN
            RAISE EXCEPTION 'Expense not found';
          END IF;
          
          -- Get family members
          SELECT COUNT(*) INTO v_member_count 
          FROM family_members 
          WHERE family_id = v_expense.family_id;
          
          -- Delete existing splits for this expense
          DELETE FROM expense_splits WHERE expense_id = p_expense_id;
          
          -- Calculate splits based on split type
          CASE p_split_type
            WHEN 'equal' THEN
              -- Equal split among all members
              v_equal_amount := v_expense.amount / v_member_count;
              
              INSERT INTO expense_splits (expense_id, member_id, amount, percentage)
              SELECT 
                p_expense_id,
                fm.id,
                v_equal_amount,
                (100.0 / v_member_count)
              FROM family_members fm
              WHERE fm.family_id = v_expense.family_id;
              
            WHEN 'percentage' THEN
              -- Percentage-based split
              IF p_split_data IS NULL OR p_split_data->'data' IS NULL THEN
                RAISE EXCEPTION 'Split data is required for percentage split';
              END IF;
              
              -- Validate total percentage equals 100%
              SELECT COALESCE(SUM((value::text)::DECIMAL(5,2)), 0) INTO v_total_percentage
              FROM jsonb_each(p_split_data->'data');
              
              IF ABS(v_total_percentage - 100.0) > 0.01 THEN
                RAISE EXCEPTION 'Total percentage must equal 100%% (current: %%)', v_total_percentage;
              END IF;
              
              -- Insert splits for each member
              FOR v_members IN 
                SELECT fm.id, fm.user_id, 
                       COALESCE((p_split_data->'data'->fm.user_id)::text::DECIMAL(5,2), 0) as percentage
                FROM family_members fm
                WHERE fm.family_id = v_expense.family_id
              LOOP
                v_member_amount := (v_expense.amount * v_members.percentage) / 100.0;
                
                INSERT INTO expense_splits (expense_id, member_id, amount, percentage)
                VALUES (p_expense_id, v_members.id, v_member_amount, v_members.percentage);
              END LOOP;
              
            WHEN 'fixed' THEN
              -- Fixed amount split
              IF p_split_data IS NULL OR p_split_data->'data' IS NULL THEN
                RAISE EXCEPTION 'Split data is required for fixed split';
              END IF;
              
              -- Validate total fixed amount equals expense amount
              SELECT COALESCE(SUM((value::text)::DECIMAL(10,2)), 0) INTO v_total_fixed
              FROM jsonb_each(p_split_data->'data');
              
              IF ABS(v_total_fixed - v_expense.amount) > 0.01 THEN
                RAISE EXCEPTION 'Total fixed amounts must equal expense amount (current: %%, expense: %%)', v_total_fixed, v_expense.amount;
              END IF;
              
              -- Insert splits for each member
              FOR v_members IN 
                SELECT fm.id, fm.user_id, 
                       COALESCE((p_split_data->'data'->fm.user_id)::text::DECIMAL(10,2), 0) as amount
                FROM family_members fm
                WHERE fm.family_id = v_expense.family_id
              LOOP
                v_member_percentage := CASE 
                  WHEN v_expense.amount > 0 THEN (v_members.amount / v_expense.amount) * 100.0
                  ELSE 0
                END;
                
                INSERT INTO expense_splits (expense_id, member_id, amount, percentage)
                VALUES (p_expense_id, v_members.id, v_members.amount, v_member_percentage);
              END LOOP;
              
            WHEN 'individual' THEN
              -- Individual expenses (only for specific members)
              IF p_split_data IS NULL OR p_split_data->'data' IS NULL THEN
                RAISE EXCEPTION 'Split data is required for individual split';
              END IF;
              
              -- Insert splits only for members with amounts
              FOR v_members IN 
                SELECT fm.id, fm.user_id, 
                       COALESCE((p_split_data->'data'->fm.user_id)::text::DECIMAL(10,2), 0) as amount
                FROM family_members fm
                WHERE fm.family_id = v_expense.family_id
                  AND (p_split_data->'data'->fm.user_id) IS NOT NULL
              LOOP
                IF v_members.amount > 0 THEN
                  v_member_percentage := CASE 
                    WHEN v_expense.amount > 0 THEN (v_members.amount / v_expense.amount) * 100.0
                    ELSE 0
                  END;
                  
                  INSERT INTO expense_splits (expense_id, member_id, amount, percentage)
                  VALUES (p_expense_id, v_members.id, v_members.amount, v_member_percentage);
                END IF;
              END LOOP;
              
            ELSE
              RAISE EXCEPTION 'Invalid split type: %', p_split_type;
          END CASE;
        END;
        $$ LANGUAGE plpgsql;
      `
    })

    if (functionError) {
      console.error('Error creating function:', functionError)
      return
    }

    console.log('✅ Calculate expense splits function created successfully')

    // Create the get_expense_splits function
    const { error: getSplitsError } = await supabase.rpc('exec_sql', {
      sql: `
        CREATE OR REPLACE FUNCTION get_expense_splits(p_expense_id UUID)
        RETURNS TABLE (
          member_id UUID,
          member_name VARCHAR(255),
          user_id TEXT,
          amount DECIMAL(10,2),
          percentage DECIMAL(5,2)
        ) AS $$
        BEGIN
          RETURN QUERY
          SELECT 
            es.member_id,
            fm.name as member_name,
            fm.user_id,
            es.amount,
            es.percentage
          FROM expense_splits es
          JOIN family_members fm ON es.member_id = fm.id
          WHERE es.expense_id = p_expense_id
          ORDER BY fm.name;
        END;
        $$ LANGUAGE plpgsql;
      `
    })

    if (getSplitsError) {
      console.error('Error creating get_expense_splits function:', getSplitsError)
      return
    }

    console.log('✅ Get expense splits function created successfully')

    // Create the get_member_balance function
    const { error: memberBalanceError } = await supabase.rpc('exec_sql', {
      sql: `
        CREATE OR REPLACE FUNCTION get_member_balance(p_family_id UUID, p_user_id TEXT)
        RETURNS TABLE (
          total_paid DECIMAL(10,2),
          total_owed DECIMAL(10,2),
          balance DECIMAL(10,2)
        ) AS $$
        BEGIN
          RETURN QUERY
          WITH member_expenses AS (
            -- Expenses paid by this member
            SELECT 
              e.amount as paid_amount,
              0 as owed_amount
            FROM expenses e
            WHERE e.family_id = p_family_id 
              AND e.paid_by = p_user_id
          ),
          member_splits AS (
            -- Expenses owed by this member
            SELECT 
              0 as paid_amount,
              es.amount as owed_amount
            FROM expense_splits es
            JOIN family_members fm ON es.member_id = fm.id
            JOIN expenses e ON es.expense_id = e.id
            WHERE fm.family_id = p_family_id 
              AND fm.user_id = p_user_id
          ),
          combined AS (
            SELECT paid_amount, owed_amount FROM member_expenses
            UNION ALL
            SELECT paid_amount, owed_amount FROM member_splits
          )
          SELECT 
            COALESCE(SUM(paid_amount), 0) as total_paid,
            COALESCE(SUM(owed_amount), 0) as total_owed,
            COALESCE(SUM(paid_amount), 0) - COALESCE(SUM(owed_amount), 0) as balance
          FROM combined;
        END;
        $$ LANGUAGE plpgsql;
      `
    })

    if (memberBalanceError) {
      console.error('Error creating get_member_balance function:', memberBalanceError)
      return
    }

    console.log('✅ Get member balance function created successfully')

    // Create the get_family_balance_summary function
    const { error: familyBalanceError } = await supabase.rpc('exec_sql', {
      sql: `
        CREATE OR REPLACE FUNCTION get_family_balance_summary(p_family_id UUID)
        RETURNS TABLE (
          member_name VARCHAR(255),
          user_id TEXT,
          total_paid DECIMAL(10,2),
          total_owed DECIMAL(10,2),
          balance DECIMAL(10,2)
        ) AS $$
        BEGIN
          RETURN QUERY
          SELECT 
            fm.name,
            fm.user_id,
            COALESCE(paid.total_paid, 0) as total_paid,
            COALESCE(owed.total_owed, 0) as total_owed,
            COALESCE(paid.total_paid, 0) - COALESCE(owed.total_owed, 0) as balance
          FROM family_members fm
          LEFT JOIN (
            -- Total paid by each member
            SELECT 
              e.paid_by,
              SUM(e.amount) as total_paid
            FROM expenses e
            WHERE e.family_id = p_family_id
            GROUP BY e.paid_by
          ) paid ON fm.user_id = paid.paid_by
          LEFT JOIN (
            -- Total owed by each member
            SELECT 
              fm2.user_id,
              SUM(es.amount) as total_owed
            FROM expense_splits es
            JOIN family_members fm2 ON es.member_id = fm2.id
            JOIN expenses e ON es.expense_id = e.id
            WHERE e.family_id = p_family_id
            GROUP BY fm2.user_id
          ) owed ON fm.user_id = owed.user_id
          WHERE fm.family_id = p_family_id
          ORDER BY fm.name;
        END;
        $$ LANGUAGE plpgsql;
      `
    })

    if (familyBalanceError) {
      console.error('Error creating get_family_balance_summary function:', familyBalanceError)
      return
    }

    console.log('✅ Get family balance summary function created successfully')
    console.log('🎉 Migration completed successfully!')

  } catch (error) {
    console.error('Migration failed:', error)
  }
}

applyMigration()
