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

  list(expedienteId?: string): Observable<DocumentItem[]> {
    const url = expedienteId ? `/api/documents/expediente/${expedienteId}` : '/api/documents';
    return this.http.get<DocumentItem[]>(url);
  }

  upload(input: {
    expedienteId: string;
    subseriesCode: string;
    docTypeCode: string;
    conditionLabel: string;
    title: string;
    file: File;
    subseriesId?: number;
    documentTypeId?: number;
  }): Observable<UploadDocumentApiResponse> {
    const form = new FormData();
    form.append('expedienteId', input.expedienteId);
    form.append('subseriesId', String(input.subseriesId ?? 1));
    form.append('documentTypeId', String(input.documentTypeId ?? 1));
    form.append('subseriesCode', input.subseriesCode);
    form.append('docTypeCode', input.docTypeCode);
    form.append('conditionLabel', input.conditionLabel);
    form.append('title', input.title);
    form.append('isDraft', 'true');
    form.append('file', input.file, input.file.name);
    return this.http.post<UploadDocumentApiResponse>('/api/documents/upload', form);
  }

  createVersion(documentId: string, changeSummary?: string): Observable<CreateVersionApiResponse> {
    return this.http.post<CreateVersionApiResponse>(`/api/documents/${documentId}/versions`, { changeSummary });
  }

  addComment(documentId: string, body: string): Observable<CreateCommentApiResponse> {
    return this.http.post<CreateCommentApiResponse>(`/api/documents/${documentId}/comments`, { body });
  }

  checkOut(documentId: string): Observable<CheckOutApiResponse> {
    return this.http.post<CheckOutApiResponse>(`/api/documents/${documentId}/checkout`, {});
  }

  checkIn(documentId: string): Observable<void> {
    return this.http.post<void>(`/api/documents/${documentId}/checkin`, {});
  }

  download(documentId: string): Observable<Blob> {
    return this.http.get(`/api/documents/${documentId}/download`, { responseType: 'blob' });
  }
}
