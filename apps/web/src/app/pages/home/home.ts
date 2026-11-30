import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { IonContent } from '@ionic/angular';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { firstValueFrom, takeWhile } from 'rxjs';
import type { StatementImportStatus } from 'shared-types';
import { StatementImportService } from '../../data-access/statement-import.service';

@Component({
  selector: 'app-home',
  imports: [IonContent],
  templateUrl: './home.html',
  styleUrl: './home.scss'
})
export class Home implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly imports = inject(StatementImportService);
  readonly importStatus = signal<StatementImportStatus | null>(null);
  readonly importError = signal<string | null>(null);
  readonly uploadPending = signal(false);
  readonly isImporting = computed(() => this.uploadPending() || ['queued', 'processing'].includes(this.importStatus()?.status ?? ''));
  readonly statusMessage = computed(() => {
    if (this.uploadPending()) return 'Uploading statement…';
    switch (this.importStatus()?.status) {
      case 'queued': return 'Statement queued.';
      case 'processing': return 'Saving and checking your PDF.';
      case 'completed': return 'Statement saved. Transaction extraction is the next step.';
      case 'failed': return this.importStatus()?.errorMessage ?? 'Statement import failed.';
      default: return '';
    }
  });

  ngOnInit(): void {
    this.imports.getLatest().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (status) => { if (status) this.observe(status); },
      error: () => this.importError.set('Statement imports need a working API and database connection.'),
    });
  }

  importSample(): void {
    void this.startImport(this.imports.uploadSample());
  }

  uploadSelectedFile(event: Event): void {
    const input = event.currentTarget as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (file) void this.startImport(this.imports.upload(file, 'upload'));
  }

  private async startImport(request: ReturnType<StatementImportService['uploadSample']>): Promise<void> {
    if (this.isImporting()) return;
    this.importError.set(null);
    this.uploadPending.set(true);
    try {
      this.observe(await firstValueFrom(request));
    } catch (error) {
      this.importError.set(error instanceof HttpErrorResponse && typeof error.error?.message === 'string'
        ? error.error.message
        : 'Could not upload the statement. Check the API connection and try again.');
    } finally {
      this.uploadPending.set(false);
    }
  }

  private observe(status: StatementImportStatus): void {
    this.importStatus.set(status);
    this.imports.watch(status.id).pipe(
      takeWhile((next) => next.status === 'queued' || next.status === 'processing', true),
      takeUntilDestroyed(this.destroyRef),
    ).subscribe({
      next: (next) => this.importStatus.set(next),
      error: () => this.importError.set('Could not refresh import status. Reload the page to recover the saved status.'),
    });
  }
}
