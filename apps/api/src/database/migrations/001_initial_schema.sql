BEGIN;

CREATE TABLE statement_imports (
  id UUID PRIMARY KEY,
  file_name TEXT NOT NULL CHECK (length(trim(file_name)) > 0),
  fingerprint CHAR(64) NOT NULL UNIQUE CHECK (fingerprint ~ '^[0-9a-f]{64}$'),
  source TEXT NOT NULL CHECK (source IN ('upload', 'synthetic')),
  status TEXT NOT NULL CHECK (status IN ('queued', 'processing', 'completed', 'failed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  completed_at TIMESTAMPTZ
);

CREATE TABLE categories (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  type TEXT NOT NULL CHECK (type IN ('income', 'expense', 'transfer')),
  is_system BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE transactions (
  id UUID PRIMARY KEY,
  import_id UUID NOT NULL REFERENCES statement_imports(id) ON DELETE CASCADE,
  transaction_date DATE NOT NULL,
  description TEXT NOT NULL CHECK (length(trim(description)) > 0),
  amount_minor BIGINT NOT NULL CHECK (amount_minor <> 0),
  currency CHAR(3) NOT NULL CHECK (currency ~ '^[A-Z]{3}$'),
  category_id TEXT REFERENCES categories(id) ON DELETE SET NULL,
  review_status TEXT NOT NULL DEFAULT 'pending' CHECK (review_status IN ('pending', 'reviewed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX transactions_import_id_idx ON transactions(import_id);
CREATE INDEX transactions_date_idx ON transactions(transaction_date);
CREATE INDEX transactions_category_id_idx ON transactions(category_id);

CREATE TABLE emergency_fund_goal (
  id SMALLINT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  target_months SMALLINT NOT NULL CHECK (target_months BETWEEN 1 AND 24),
  current_savings_minor BIGINT NOT NULL DEFAULT 0 CHECK (current_savings_minor >= 0),
  target_amount_minor BIGINT NOT NULL CHECK (target_amount_minor >= 0),
  monthly_contribution_minor BIGINT NOT NULL DEFAULT 0 CHECK (monthly_contribution_minor >= 0),
  target_date DATE NOT NULL,
  currency CHAR(3) NOT NULL CHECK (currency ~ '^[A-Z]{3}$'),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMIT;
