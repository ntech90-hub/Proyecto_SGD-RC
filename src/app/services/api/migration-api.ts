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

  /**
   * Consulta el avance de migración y los archivos que requieren clasificación manual.
   * @returns Contadores del proceso y bandeja de archivos pendientes.
   */
  listPending(): Observable<MigrationPendingResponse> {
    return this.http.get<MigrationPendingResponse>('/api/migration/pending');
  }

  /**
   * Pide escanear un lote adicional del repositorio heredado.
   * @returns Archivo detectado y agregado a la bandeja de saneamiento.
   */
  scanBatch(): Observable<LegacyFileItem> {
    return this.http.post<LegacyFileItem>('/api/migration/scan-batch', {});
  }

  /**
   * Clasifica un archivo heredado y lo incorpora al expediente indicado.
   * @param fileId Identificador del archivo pendiente.
   * @param expedienteCode Código del expediente de destino.
   * @param subseriesType Subserie y tipo documental elegidos en la interfaz.
   * @returns Resultado de clasificación, con nombre oficial y digest calculado.
   */
  classify(fileId: string, expedienteCode: string, subseriesType: string): Observable<ClassifyLegacyResponse> {
    return this.http.post<ClassifyLegacyResponse>('/api/migration/classify', {
      fileId,
      expedienteCode,
      subseriesType,
    });
  }
}
