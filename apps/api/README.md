# MoneyMap API

## Statement imports

Statement imports use PostgreSQL. Apply the migrations in order before using these endpoints; see the [database setup](src/database/README.md).

This single-user demo has no authentication or import-deletion UI yet. Use only the supplied synthetic statement until those protections are added; uploaded PDFs remain stored in PostgreSQL.

### Start an import

`POST /api/imports` accepts multipart form data with a `file` PDF and optional `source` (`upload` or `synthetic`). The upload limit is 5 MB. The API checks the PDF signature, stores the bytes with the import record, and emits status changes over GraphQL subscriptions.

```powershell
curl.exe -F "file=@apps/web/public/samples/moneymap-synthetic-statement.pdf" -F "source=synthetic" http://localhost:3000/api/imports
```

The response includes the import `id`, `fileName`, `source`, `status`, `createdAt`, `completedAt`, and `errorMessage`. A valid PDF moves through `queued`, `processing`, and `completed`. `completed` means the statement file is safely stored; transaction extraction is handled in FIN-005. A PDF with an invalid signature is recorded with `failed` status and a safe error message.

### Recover status

- `GET /api/imports/latest` returns the most recent import or `null`.
- `GET /api/imports/:id` returns its current persisted status. The UI calls this after page load and after a WebSocket reconnect.

### Live updates

GraphQL runs at `/graphql`; subscriptions use the `graphql-ws` WebSocket protocol. Subscribe with an import UUID:

```graphql
subscription ImportStatusChanged($importId: ID!) {
  importStatusChanged(importId: $importId) {
    id
    fileName
    source
    status
    createdAt
    completedAt
    errorMessage
  }
}
```

### Failure responses

- `400 Bad Request`: missing file or unsupported source.
- `409 Conflict`: the same PDF fingerprint has already been imported.
- `413 Payload Too Large`: file exceeds 5 MB.
- `503 Service Unavailable`: database is not configured or the import could not be saved.
- Invalid PDF signature: HTTP 201 with a persisted `failed` import status and an explanatory `errorMessage`.

No document contents or database errors are returned in status messages.
