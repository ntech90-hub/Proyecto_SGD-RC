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

  /**
   * Recupera el catálogo territorial y sus contadores de programas y expedientes.
   * @returns Lista observable de territoriales.
   */
  list(): Observable<TerritorialApiDto[]> {
    return this.http.get<TerritorialApiDto[]>('/api/territories');
  }

  /**
   * Consulta el detalle operativo de una territorial identificada por su código.
   * @param code Código territorial.
   * @returns Información territorial, expedientes y contratistas activos.
   */
  getByCode(code: string): Observable<TerritorialDetailDto> {
    return this.http.get<TerritorialDetailDto>(`/api/territories/${code}`);
  }
}
