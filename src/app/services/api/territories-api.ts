import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ExpedienteItem } from '../../models/sgdrc.models';

export interface TerritorialApiDto {
  id: number;
  code: string;
  manualDependency: string;
  name: string;
  area?: string;
  headquartersCity?: string;
  hexColor: string;
  isCentral: boolean;
  isActive: boolean;
  activeExpedientesCount: number;
  programsCount: number;
}

export interface TerritorialDetailDto {
  territorial: TerritorialApiDto;
  expedientes: ExpedienteItem[];
  activeContractorsCount: number;
}

@Injectable({ providedIn: 'root' })
export class TerritoriesApi {
  private readonly http = inject(HttpClient);

  list(): Observable<TerritorialApiDto[]> {
    return this.http.get<TerritorialApiDto[]>('/api/territories');
  }

  getByCode(code: string): Observable<TerritorialDetailDto> {
    return this.http.get<TerritorialDetailDto>(`/api/territories/${code}`);
  }
}
