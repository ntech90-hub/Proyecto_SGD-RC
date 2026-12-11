import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { TrdSubseriesItem } from '../../models/sgdrc.models';

export interface TrdSeriesDto {
  id: number;
  code: string;
  name: string;
  subseries: TrdSubseriesItem[];
}

export interface QualityFactorDto {
  id: number;
  code: string;
  name: string;
  weightPct: number;
}

export interface CreateSubseriesPayload {
  code: string;
  name: string;
  retentionGestion: number;
  retentionCentral: number;
  disposition: string;
}

@Injectable({ providedIn: 'root' })
export class TrdApi {
  private readonly http = inject(HttpClient);

  getTree(): Observable<TrdSeriesDto[]> {
    return this.http.get<TrdSeriesDto[]>('/api/trd/tree');
  }

  getFactors(): Observable<QualityFactorDto[]> {
    return this.http.get<QualityFactorDto[]>('/api/trd/factors');
  }

  createSubseries(payload: CreateSubseriesPayload): Observable<TrdSubseriesItem> {
    return this.http.post<TrdSubseriesItem>('/api/trd/subseries', payload);
  }
}
