import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ProgramItem } from '../../models/sgdrc.models';

export interface CreateProgramPayload {
  sniesCode: string;
  name: string;
  level: string;
  mode: string;
  region: string;
  resolution: string;
  credits: number;
}

@Injectable({ providedIn: 'root' })
export class ProgramsApi {
  private readonly http = inject(HttpClient);

  list(filters?: { mode?: string; level?: string; q?: string }): Observable<ProgramItem[]> {
    let params = new HttpParams();
    if (filters?.mode && filters.mode !== 'Todas') params = params.set('mode', filters.mode);
    if (filters?.level && filters.level !== 'Todos') params = params.set('level', filters.level);
    if (filters?.q) params = params.set('q', filters.q);
    return this.http.get<ProgramItem[]>('/api/programs', { params });
  }

  create(payload: CreateProgramPayload): Observable<ProgramItem> {
    return this.http.post<ProgramItem>('/api/programs', payload);
  }
}
