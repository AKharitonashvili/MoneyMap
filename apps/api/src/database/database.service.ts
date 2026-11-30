import { Injectable, OnModuleDestroy, ServiceUnavailableException } from '@nestjs/common';
import { Pool, type QueryResult, type QueryResultRow } from 'pg';

@Injectable()
export class DatabaseService implements OnModuleDestroy {
  private readonly pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    connectionTimeoutMillis: 5000,
    ...(process.env.DATABASE_SSL === 'true' && { ssl: { rejectUnauthorized: true } }),
  });

  query<Row extends QueryResultRow = QueryResultRow>(sql: string, values?: unknown[]): Promise<QueryResult<Row>> {
    if (!process.env.DATABASE_URL) {
      throw new ServiceUnavailableException('Database is not configured. Set DATABASE_URL to enable statement imports.');
    }

    return this.pool.query<Row>(sql, values);
  }

  async onModuleDestroy(): Promise<void> {
    await this.pool.end();
  }
}
