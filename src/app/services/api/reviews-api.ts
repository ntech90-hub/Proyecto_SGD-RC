import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ReviewComment, ReviewItem } from '../../models/sgdrc.models';

export interface ReviewQueueDto extends Omit<ReviewItem, 'id'> {
  documentId: string;
  comments: ReviewComment[];
}

export interface ApproveResponse {
  documentId: string;
  officialFilename: string;
}

@Injectable({ providedIn: 'root' })
export class ReviewsApi {
  private readonly http = inject(HttpClient);

  /**
   * Recupera la bandeja de documentos asignados a revisión y sus observaciones.
   * @returns Cola observable de revisión.
   */
  listQueue(): Observable<ReviewQueueDto[]> {
    return this.http.get<ReviewQueueDto[]>('/api/reviews');
  }

  /**
   * Envía un documento a la bandeja de revisión.
   * @param documentId Identificador del documento.
   * @returns Observable que completa al confirmar el envío.
   */
  submit(documentId: string): Observable<void> {
    return this.http.post<void>(`/api/reviews/${documentId}/submit`, {});
  }

  /**
   * Agrega una observación al historial de revisión del documento.
   * @param documentId Identificador del documento.
   * @param body Texto del comentario.
   * @returns Respuesta observable de creación.
   */
  addComment(documentId: string, body: string): Observable<unknown> {
    return this.http.post(`/api/reviews/${documentId}/comments`, { body });
  }

  /**
   * Devuelve el documento a su responsable con observaciones obligatorias.
   * @param documentId Identificador del documento.
   * @param observation Motivo de devolución registrado en el historial.
   * @returns Observable que completa al confirmar la devolución.
   */
  returnWithObservations(documentId: string, observation: string): Observable<void> {
    return this.http.post<void>(`/api/reviews/${documentId}/return`, { observation });
  }

  /**
   * Aprueba un documento y solicita su promoción a versión oficial.
   * @param documentId Identificador del documento.
   * @param approvalNote Nota opcional que acompaña el aval.
   * @returns Identificador del documento y nombre de archivo oficial.
   */
  approve(documentId: string, approvalNote?: string): Observable<ApproveResponse> {
    return this.http.post<ApproveResponse>(`/api/reviews/${documentId}/approve`, { approvalNote });
  }
}
