import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { createClient } from 'graphql-ws';
import { Observable, Subject, switchMap } from 'rxjs';
import type { StatementImportSource, StatementImportStatus } from 'shared-types';

interface ImportStatusMessage {
  importStatusChanged: StatementImportStatus;
}

@Injectable({ providedIn: 'root' })
export class StatementImportService {
  private readonly http = inject(HttpClient);
  private readonly reconnected = new Subject<void>();
  private readonly client = createClient({
    url: `${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/graphql`,
    retryAttempts: Infinity,
    on: { connected: () => this.reconnected.next() },
  });

  upload(file: File, source: StatementImportSource): Observable<StatementImportStatus> {
    const form = new FormData();
    form.append('file', file, file.name);
    form.append('source', source);
    return this.http.post<StatementImportStatus>('/api/imports', form);
  }

  uploadSample(): Observable<StatementImportStatus> {
    return this.http.get('/samples/moneymap-synthetic-statement.pdf', { responseType: 'blob' }).pipe(
      switchMap((blob) => this.upload(new File([blob], 'moneymap-synthetic-statement.pdf', { type: 'application/pdf' }), 'synthetic')),
    );
  }

  getLatest(): Observable<StatementImportStatus | null> {
    return this.http.get<StatementImportStatus | null>('/api/imports/latest');
  }

  watch(id: string): Observable<StatementImportStatus> {
    return new Observable((subscriber) => {
      const reload = () => this.http.get<StatementImportStatus>(`/api/imports/${id}`).subscribe({
        next: (status) => subscriber.next(status),
        // Keep the socket subscription alive; a later reconnect will retry the persisted status lookup.
        error: () => undefined,
      });
      const reconnectSubscription = this.reconnected.subscribe(reload);
      const dispose = this.client.subscribe<ImportStatusMessage>(
        {
          query: 'subscription ImportStatusChanged($importId: ID!) { importStatusChanged(importId: $importId) { id fileName source status createdAt completedAt errorMessage } }',
          variables: { importId: id },
        },
        {
          next: (result) => {
            const status = result.data?.importStatusChanged;
            if (status) subscriber.next(status);
          },
          error: (error) => subscriber.error(error),
          complete: () => undefined,
        },
      );
      reload();
      return () => {
        dispose();
        reconnectSubscription.unsubscribe();
      };
    });
  }
}
