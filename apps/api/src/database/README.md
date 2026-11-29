# Database

MoneyMap's first PostgreSQL migration is `migrations/001_initial_schema.sql`. It creates statement imports, categories, transactions, and the single emergency-fund goal. Deleting an import cascades to its transactions; removing a category keeps transactions and clears their category.

Run the migration once against a clean local database, then load the optional synthetic development records:

```powershell
$env:DATABASE_URL = 'postgresql://moneymap:moneymap@localhost:5432/moneymap'
psql $env:DATABASE_URL -v ON_ERROR_STOP=1 -f apps/api/src/database/migrations/001_initial_schema.sql
psql $env:DATABASE_URL -v ON_ERROR_STOP=1 -f apps/api/src/database/seeds/development.sql
```

Set `DATABASE_URL` to the same connection string configured in `.env`. PostgreSQL client tools (`psql`) and a local PostgreSQL server must be installed and running. The seed is synthetic development data and uses stable identifiers, so it can be applied again safely.

Amounts are signed integer minor units (`-1250` means a 12.50 expense); currencies use ISO 4217 codes. PostgreSQL `BIGINT` values should be serialized as decimal strings at API boundaries to avoid JavaScript precision loss. Imports store a SHA-256 fingerprint for duplicate detection, not document contents.
