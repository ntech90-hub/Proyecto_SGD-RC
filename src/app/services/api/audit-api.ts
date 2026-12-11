import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

export interface AuditLogEntryDto {
  sequenceId: number;
  eventId: string;
  timestampUtc: string;
  actionCode: string;
  actorUsername: string;
  actorRoleName?: string;
  detailSummary: string;
  clientIp?: string;
  tone?: 'green' | 'blue' | 'orange' | 'gray';
  fileSha256?: string;
  previousEntryHash: string;
  entryHash: string;
}

export interface AuditListResponse {
  totalEntries: number;
  brokenSequenceId?: number | null;
  isIntact: boolean;
  entries: AuditLogEntryDto[];
}

export interface AuditVerifyResponse {
  totalEntries: number;
  brokenSequenceId?: number | null;
  isIntact: boolean;
  verifiedAtUtc: string;
}

@Injectable({ providedIn: 'root' })
export class AuditApi {
  private readonly http = inject(HttpClient);

  list(filters?: { action?: string; date?: string; q?: string }): Observable<AuditListResponse> {
    let params = new HttpParams();
    if (filters?.action && filters.action !== 'Todas') params = params.set('action', filters.action);
    if (filters?.date) params = params.set('date', filters.date);
    if (filters?.q) params = params.set('q', filters.q);
    return this.http.get<AuditListResponse>('/api/audit', { params });
  }

  verify(): Observable<AuditVerifyResponse> {
    return this.http.post<AuditVerifyResponse>('/api/audit/verify', {});
  }
}
