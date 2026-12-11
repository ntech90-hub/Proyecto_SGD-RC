import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ExpedienteItem } from '../../models/sgdrc.models';

export interface OpenExpedientePayload {
  sniesCode: string;
  processType: string;
  region: string;
}

export interface OpenExpedienteResponse {
  expedienteId: string;
  code: string;
  relativeFolderPath: string;
  expediente?: ExpedienteItem;
}

@Injectable({ providedIn: 'root' })
export class ExpedientesApi {
  private readonly http = inject(HttpClient);

  list(): Observable<ExpedienteItem[]> {
    return this.http.get<ExpedienteItem[]>('/api/expedientes');
  }

  open(payload: OpenExpedientePayload): Observable<OpenExpedienteResponse> {
    return this.http.post<OpenExpedienteResponse>('/api/expedientes', payload);
  }

  downloadPreliminaryFuid(expedienteId: string): Observable<Blob> {
    return this.http.get(`/api/expedientes/${expedienteId}/fuid-report`, { responseType: 'blob' });
  }

  closeAndExportFuid(expedienteId: string): Observable<Blob> {
    return this.http.post(`/api/expedientes/${expedienteId}/close-fuid`, {}, { responseType: 'blob' });
  }
}
