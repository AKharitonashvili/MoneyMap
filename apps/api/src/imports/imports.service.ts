import { createHash, randomUUID } from 'node:crypto';
import { BadRequestException, ConflictException, HttpException, Inject, Injectable, NotFoundException, OnModuleInit, ServiceUnavailableException } from '@nestjs/common';
import { PubSub } from 'graphql-subscriptions';
import type { StatementImportSource, StatementImportState, StatementImportStatus } from 'shared-types';
import { DatabaseService } from '../database/database.service';

export const IMPORT_STATUS_PUB_SUB = 'IMPORT_STATUS_PUB_SUB';
export const MAX_STATEMENT_BYTES = 5 * 1024 * 1024;

interface ImportRow {
  id: string;
  file_name: string;
  source: StatementImportSource;
  status: StatementImportState;
  created_at: Date;
  completed_at: Date | null;
  error_message: string | null;
  document_data?: Buffer | null;
  fingerprint?: string;
}

@Injectable()
export class ImportsService implements OnModuleInit {
  constructor(
    private readonly database: DatabaseService,
    @Inject(IMPORT_STATUS_PUB_SUB) private readonly pubSub: PubSub,
  ) {}

  onModuleInit(): void {
    if (!process.env.DATABASE_URL) return;
    void this.database.query<{ id: string }>(
      `SELECT id FROM statement_imports WHERE status IN ('queued', 'processing')`,
    ).then(({ rows }) => {
      for (const { id } of rows) setImmediate(() => void this.process(id));
    }).catch(() => undefined); // shortcut: startup recovery retries on restart; this single-process demo has no background worker.
  }

  async create(file: Express.Multer.File | undefined, requestedSource = 'upload'): Promise<StatementImportStatus> {
    if (!file) {
      throw new BadRequestException('Choose a PDF statement to import.');
    }
    if (requestedSource !== 'upload' && requestedSource !== 'synthetic') {
      throw new BadRequestException('Unknown statement source.');
    }

    const source = requestedSource as StatementImportSource;
    const fileName = file.originalname.split(/[\\/]/).pop()?.replace(/\p{Cc}/gu, '').trim() || 'statement.pdf';
    const fingerprint = createHash('sha256').update(file.buffer).digest('hex');
    const pdfError = this.validatePdf(file);
    const id = randomUUID();

    try {
      const result = await this.database.query<ImportRow>(
        `INSERT INTO statement_imports
           (id, file_name, fingerprint, source, status, completed_at, error_message, document_data)
         VALUES ($1, $2, $3, $4, $5, CASE WHEN $5 = 'failed' THEN now() END, $6, CASE WHEN $5 = 'failed' THEN NULL ELSE $7 END)
         RETURNING id, file_name, source, status, created_at, completed_at, error_message`,
        [id, fileName, fingerprint, source, pdfError ? 'failed' : 'queued', pdfError, file.buffer],
      );
      const created = this.toStatus(result.rows[0]);
      this.publish(created);

      if (!pdfError) {
        setImmediate(() => void this.process(id));
      }
      return created;
    } catch (error) {
      if ((error as { code?: string }).code === '23505') {
        throw new ConflictException('This statement has already been imported.');
      }
      if (error instanceof HttpException) throw error;
      throw new ServiceUnavailableException('The statement could not be saved. Check the database connection and try again.');
    }
  }

  async latest(): Promise<StatementImportStatus | null> {
    const result = await this.database.query<ImportRow>(
      `SELECT id, file_name, source, status, created_at, completed_at, error_message
       FROM statement_imports ORDER BY created_at DESC LIMIT 1`,
    );
    return result.rows[0] ? this.toStatus(result.rows[0]) : null;
  }

  async get(id: string): Promise<StatementImportStatus> {
    const status = await this.find(id);
    if (!status) throw new NotFoundException('Statement import not found.');
    return status;
  }

  async find(id: string): Promise<StatementImportStatus | null> {
    const result = await this.database.query<ImportRow>(
      `SELECT id, file_name, source, status, created_at, completed_at, error_message
       FROM statement_imports WHERE id = $1`,
      [id],
    );
    return result.rows[0] ? this.toStatus(result.rows[0]) : null;
  }

  private validatePdf(file: Express.Multer.File): string | null {
    if (!file.buffer.length || file.buffer.subarray(0, 5).toString('ascii') !== '%PDF-') {
      return 'The selected file is not a valid PDF statement.';
    }
    return null;
  }

  private async process(id: string): Promise<void> {
    try {
      const processing = await this.database.query<ImportRow>(
        `UPDATE statement_imports SET status = 'processing'
         WHERE id = $1 AND status IN ('queued', 'processing')
         RETURNING id, file_name, source, status, created_at, completed_at, error_message, document_data, fingerprint`,
        [id],
      );
      if (!processing.rows[0]) return;
      this.publish(this.toStatus(processing.rows[0]));

      const { document_data: document, fingerprint } = processing.rows[0];
      const actualFingerprint = createHash('sha256').update(document ?? Buffer.alloc(0)).digest('hex');
      if (!document || actualFingerprint !== fingerprint) {
        throw new Error('Stored document integrity check failed.');
      }

      const completed = await this.database.query<ImportRow>(
        `UPDATE statement_imports SET status = 'completed', completed_at = now()
         WHERE id = $1 AND status = 'processing'
         RETURNING id, file_name, source, status, created_at, completed_at, error_message`,
        [id],
      );
      if (completed.rows[0]) this.publish(this.toStatus(completed.rows[0]));
    } catch {
      try {
        const failed = await this.database.query<ImportRow>(
          `UPDATE statement_imports SET status = 'failed', completed_at = now(), error_message = 'Statement could not be saved.'
           WHERE id = $1 AND status IN ('queued', 'processing')
           RETURNING id, file_name, source, status, created_at, completed_at, error_message`,
          [id],
        );
        if (failed.rows[0]) this.publish(this.toStatus(failed.rows[0]));
      } catch {
        // The original database failure is surfaced on the next status reload.
      }
    }
  }

  private publish(status: StatementImportStatus): void {
    void this.pubSub.publish(`importStatusChanged:${status.id}`, { importStatusChanged: status });
  }

  private toStatus(row: ImportRow): StatementImportStatus {
    return {
      id: row.id,
      fileName: row.file_name,
      source: row.source,
      status: row.status,
      createdAt: row.created_at.toISOString(),
      completedAt: row.completed_at?.toISOString() ?? null,
      errorMessage: row.error_message,
    };
  }
}
