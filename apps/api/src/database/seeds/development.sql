BEGIN;

INSERT INTO categories (id, name, type) VALUES
  ('income', 'Income', 'income'),
  ('housing', 'Housing', 'expense'),
  ('groceries', 'Groceries', 'expense'),
  ('transport', 'Transport', 'expense'),
  ('utilities', 'Utilities', 'expense'),
  ('subscriptions', 'Subscriptions', 'expense'),
  ('other-expense', 'Other expense', 'expense'),
  ('transfer', 'Transfer', 'transfer')
ON CONFLICT (id) DO NOTHING;

INSERT INTO statement_imports (id, file_name, fingerprint, source, status, completed_at)
VALUES (
  '00000000-0000-4000-8000-000000000001',
  'moneymap-synthetic-statement.pdf',
  repeat('a', 64),
  'synthetic',
  'completed',
  now()
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO transactions (id, import_id, transaction_date, description, amount_minor, currency, category_id, review_status)
VALUES
  ('00000000-0000-4000-8000-000000000011', '00000000-0000-4000-8000-000000000001', DATE '2026-11-01', 'Synthetic salary', 320000, 'USD', 'income', 'reviewed'),
  ('00000000-0000-4000-8000-000000000012', '00000000-0000-4000-8000-000000000001', DATE '2026-11-03', 'Synthetic rent', -110000, 'USD', 'housing', 'pending'),
  ('00000000-0000-4000-8000-000000000013', '00000000-0000-4000-8000-000000000001', DATE '2026-11-06', 'Synthetic grocery store', -6850, 'USD', 'groceries', 'pending'),
  ('00000000-0000-4000-8000-000000000014', '00000000-0000-4000-8000-000000000001', DATE '2026-11-10', 'Synthetic transit pass', -2500, 'USD', 'transport', 'pending')
ON CONFLICT (id) DO NOTHING;

INSERT INTO emergency_fund_goal (id, target_months, current_savings_minor, target_amount_minor, monthly_contribution_minor, target_date, currency)
VALUES (1, 6, 50000, 1200000, 50000, DATE '2028-11-01', 'USD')
ON CONFLICT (id) DO NOTHING;

COMMIT;
