import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { TrdSubseriesItem } from '../../models/sgdrc.models';

export interface TrdDocumentTypeDto {
  id: number;
  subseriesId: number;
  codeAcronym: string;
  name: string;
  sacesProcedure: string | null;
  isMandatory: boolean;
}

export interface TrdSubseriesDto {
  id: number;
  seriesId: number;
  code: string;
  name: string;
  retentionGestion: number;
  retentionCentral: number;
  finalDisposition: string;
  allowedExtensions: string;
  documentTypes: TrdDocumentTypeDto[];
}

export interface TrdSeriesDto {
  id: number;
  code: string;
  name: string;
  subseries: TrdSubseriesDto[];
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
