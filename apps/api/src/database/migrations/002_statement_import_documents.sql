BEGIN;

ALTER TABLE statement_imports
  ADD COLUMN document_data BYTEA,
  ADD COLUMN error_message TEXT;

COMMIT;
