export interface ApiHealthResponse {
  status: 'ok';
  service: 'moneymap-api';
  timestamp: string;
}

export type StatementImportSource = 'upload' | 'synthetic';
export type StatementImportState = 'queued' | 'processing' | 'completed' | 'failed';

export interface StatementImportStatus {
  id: string;
  fileName: string;
  source: StatementImportSource;
  status: StatementImportState;
  createdAt: string;
  completedAt: string | null;
  errorMessage: string | null;
}
