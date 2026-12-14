import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ProgramItem } from '../../models/sgdrc.models';

export interface CreateProgramPayload {
  sniesCode: string;
  name: string;
  level: string;
  mode: string;
  region: string;
  resolution: string;
  credits: number;
}

@Injectable({ providedIn: 'root' })
export class ProgramsApi {
  private readonly http = inject(HttpClient);

  /**
   * Consulta el catálogo de programas aplicando modalidad, nivel y búsqueda opcionales.
   * @param filters Filtros de consulta; se omiten los valores vacíos o «Todas/Todos».
   * @returns Lista observable de programas académicos.
   */
  list(filters?: { mode?: string; level?: string; q?: string }): Observable<ProgramItem[]> {
    let params = new HttpParams();
    if (filters?.mode && filters.mode !== 'Todas') params = params.set('mode', filters.mode);
    if (filters?.level && filters.level !== 'Todos') params = params.set('level', filters.level);
    if (filters?.q) params = params.set('q', filters.q);
    return this.http.get<ProgramItem[]>('/api/programs', { params });
  }

  /**
   * Registra un programa académico en el catálogo institucional.
   * @param payload Datos SNIES, oferta, territorial, resolución y créditos.
   * @returns Programa creado por la API.
   */
  create(payload: CreateProgramPayload): Observable<ProgramItem> {
    return this.http.post<ProgramItem>('/api/programs', payload);
  }
}
