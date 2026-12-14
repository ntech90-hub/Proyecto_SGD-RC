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

  /**
   * Recupera el árbol de series, subseries y tipos documentales habilitados.
   * @returns Árbol TRD observable.
   */
  getTree(): Observable<TrdSeriesDto[]> {
    return this.http.get<TrdSeriesDto[]>('/api/trd/tree');
  }

  /**
   * Consulta los factores de calidad configurados para la evaluación.
   * @returns Factores y ponderaciones observables.
   */
  getFactors(): Observable<QualityFactorDto[]> {
    return this.http.get<QualityFactorDto[]>('/api/trd/factors');
  }

  /**
   * Agrega una subserie documental al cuadro de clasificación.
   * @param payload Código, nombre, tiempos de retención y disposición final.
   * @returns Subserie creada por la API.
   */
  createSubseries(payload: CreateSubseriesPayload): Observable<TrdSubseriesItem> {
    return this.http.post<TrdSubseriesItem>('/api/trd/subseries', payload);
  }
}
