import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { DocumentItem, LegacyFileItem } from '../../models/sgdrc.models';

export interface MigrationPendingResponse {
  processedCount: number;
  totalCount: number;
  pendingCount: number;
  files: LegacyFileItem[];
}

export interface ClassifyLegacyResponse {
  fileId: string;
  documentId: string;
  officialFilename: string;
  sha256Hash: string;
  document?: DocumentItem;
}

@Injectable({ providedIn: 'root' })
export class MigrationApi {
  private readonly http = inject(HttpClient);

  listPending(): Observable<MigrationPendingResponse> {
    return this.http.get<MigrationPendingResponse>('/api/migration/pending');
  }

  scanBatch(): Observable<LegacyFileItem> {
    return this.http.post<LegacyFileItem>('/api/migration/scan-batch', {});
  }

  classify(fileId: string, expedienteCode: string, subseriesType: string): Observable<ClassifyLegacyResponse> {
    return this.http.post<ClassifyLegacyResponse>('/api/migration/classify', {
      fileId,
      expedienteCode,
      subseriesType,
    });
  }
}
