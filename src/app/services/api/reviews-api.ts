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

  listQueue(): Observable<ReviewQueueDto[]> {
    return this.http.get<ReviewQueueDto[]>('/api/reviews');
  }

  submit(documentId: string): Observable<void> {
    return this.http.post<void>(`/api/reviews/${documentId}/submit`, {});
  }

  addComment(documentId: string, body: string): Observable<unknown> {
    return this.http.post(`/api/reviews/${documentId}/comments`, { body });
  }

  returnWithObservations(documentId: string, observation: string): Observable<void> {
    return this.http.post<void>(`/api/reviews/${documentId}/return`, { observation });
  }

  approve(documentId: string, approvalNote?: string): Observable<ApproveResponse> {
    return this.http.post<ApproveResponse>(`/api/reviews/${documentId}/approve`, { approvalNote });
  }
}
