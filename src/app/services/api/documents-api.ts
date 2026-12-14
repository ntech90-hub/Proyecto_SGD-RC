import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { DocumentItem, DocumentVersionItem, ExpedientComment } from '../../models/sgdrc.models';

export interface UploadDocumentApiResponse {
  documentId: string;
  versionId: string;
  officialFilename: string;
  versionTag: string;
  sha256Hash: string;
  document?: DocumentItem;
}

export interface CreateVersionApiResponse {
  versionId: string;
  versionTag: string;
  sha256Hash: string;
  version?: DocumentVersionItem;
}

export interface CreateCommentApiResponse {
  commentId: string;
  comment?: ExpedientComment;
}

export interface CheckOutApiResponse {
  documentId: string;
  lockExpiresAtUtc: string;
  lockedBy?: string;
}

@Injectable({ providedIn: 'root' })
export class DocumentsApi {
  private readonly http = inject(HttpClient);

  /**
   * Lista los documentos del repositorio o los de un expediente concreto.
   * @param expedienteId Identificador opcional del expediente que limita la consulta.
   * @returns Documentos con su estado y metadatos de custodia.
   */
  list(expedienteId?: string): Observable<DocumentItem[]> {
    const url = expedienteId ? `/api/documents/expediente/${expedienteId}` : '/api/documents';
    return this.http.get<DocumentItem[]>(url);
  }

  /**
   * Envía el archivo y sus metadatos como formulario multipart al repositorio.
   * @param input Expediente, clasificación TRD, título y archivo seleccionado.
   * @returns Identificadores, nombre oficial, digest y documento creado cuando está disponible.
   */
  upload(input: {
    expedienteId: string;
    subseriesCode: string;
    docTypeCode: string;
    conditionLabel: string;
    title: string;
    file: File;
    subseriesId: number;
    documentTypeId: number;
  }): Observable<UploadDocumentApiResponse> {
    const form = new FormData();
    form.append('expedienteId', input.expedienteId);
    form.append('subseriesId', String(input.subseriesId));
    form.append('documentTypeId', String(input.documentTypeId));
    form.append('subseriesCode', input.subseriesCode);
    form.append('docTypeCode', input.docTypeCode);
    form.append('conditionLabel', input.conditionLabel);
    form.append('title', input.title);
    form.append('isDraft', 'true');
    form.append('file', input.file, input.file.name);
    return this.http.post<UploadDocumentApiResponse>('/api/documents/upload', form);
  }

  /**
   * Solicita una nueva versión de un documento existente.
   * @param documentId Identificador del documento.
   * @param changeSummary Descripción opcional de los cambios.
   * @returns Identificador, etiqueta y digest de la versión creada.
   */
  createVersion(documentId: string, changeSummary?: string): Observable<CreateVersionApiResponse> {
    return this.http.post<CreateVersionApiResponse>(`/api/documents/${documentId}/versions`, { changeSummary });
  }

  /**
   * Registra un comentario asociado al historial del documento.
   * @param documentId Identificador del documento.
   * @param body Texto de la observación.
   * @returns Identificador y datos opcionales del comentario creado.
   */
  addComment(documentId: string, body: string): Observable<CreateCommentApiResponse> {
    return this.http.post<CreateCommentApiResponse>(`/api/documents/${documentId}/comments`, { body });
  }

  /**
   * Solicita el bloqueo temporal exclusivo para editar el documento (check-out).
   * @param documentId Identificador del documento.
   * @returns Datos del bloqueo y su fecha de expiración.
   */
  checkOut(documentId: string): Observable<CheckOutApiResponse> {
    return this.http.post<CheckOutApiResponse>(`/api/documents/${documentId}/checkout`, {});
  }

  /**
   * Libera el bloqueo de edición del documento (check-in).
   * @param documentId Identificador del documento.
   * @returns Observable que completa cuando la API confirma la operación.
   */
  checkIn(documentId: string): Observable<void> {
    return this.http.post<void>(`/api/documents/${documentId}/checkin`, {});
  }

  /**
   * Descarga el contenido binario asociado al documento.
   * @param documentId Identificador del documento.
   * @returns Observable con el archivo como `Blob`.
   */
  download(documentId: string): Observable<Blob> {
    return this.http.get(`/api/documents/${documentId}/download`, { responseType: 'blob' });
  }
}
