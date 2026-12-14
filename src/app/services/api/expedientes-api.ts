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

  /**
   * Recupera los expedientes visibles para la sesión actual.
   * @returns Lista observable de expedientes.
   */
  list(): Observable<ExpedienteItem[]> {
    return this.http.get<ExpedienteItem[]>('/api/expedientes');
  }

  /**
   * Abre un expediente vinculado a un programa y a un trámite SACES.
   * @param payload Código SNIES, tipo de trámite y territorial responsable.
   * @returns Identificadores y código del expediente creado.
   */
  open(payload: OpenExpedientePayload): Observable<OpenExpedienteResponse> {
    return this.http.post<OpenExpedienteResponse>('/api/expedientes', payload);
  }

  /**
   * Genera y descarga el reporte FUID preliminar del expediente.
   * @param expedienteId Identificador del expediente.
   * @returns Archivo CSV en forma de `Blob`.
   */
  downloadPreliminaryFuid(expedienteId: string): Observable<Blob> {
    return this.http.get(`/api/expedientes/${expedienteId}/fuid-report`, { responseType: 'blob' });
  }

  /**
   * Solicita el cierre del expediente y la exportación de su inventario FUID.
   * @param expedienteId Identificador del expediente que se desea cerrar.
   * @returns CSV final del inventario como `Blob`.
   */
  closeAndExportFuid(expedienteId: string): Observable<Blob> {
    return this.http.post(`/api/expedientes/${expedienteId}/close-fuid`, {}, { responseType: 'blob' });
  }
}
