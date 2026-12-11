import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ContractorItem } from '../../models/sgdrc.models';

export interface CreateContractorPayload {
  fullName: string;
  username: string;
  contractNumber: string;
  programName: string;
  region: string;
  startDate: string;
  endDate: string;
}

@Injectable({ providedIn: 'root' })
export class ContractorsApi {
  private readonly http = inject(HttpClient);

  list(onlyActive?: boolean): Observable<ContractorItem[]> {
    let params = new HttpParams();
    if (onlyActive) params = params.set('onlyActive', 'true');
    return this.http.get<ContractorItem[]>('/api/contractors', { params });
  }

  create(payload: CreateContractorPayload): Observable<ContractorItem> {
    return this.http.post<ContractorItem>('/api/contractors', payload);
  }
}
