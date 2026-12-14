import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiDashboardMetrics, ApiHealthInfo } from '../../models/sgdrc.models';

export interface DatabaseInfoResponse {
  configuredProvider: string;
  resolvedProvider: string;
  efProviderName?: string;
  autoCreateAndSeed: boolean;
  supportedProviders: string[];
}

@Injectable({ providedIn: 'root' })
export class SystemApi {
  private readonly http = inject(HttpClient);

  /**
   * Consulta el estado operativo y la conexión de la API.
   * @returns Información observable de salud del servicio.
   */
  getHealth(): Observable<ApiHealthInfo> {
    return this.http.get<ApiHealthInfo>('/api/system/health');
  }

  /**
   * Consulta el proveedor de base de datos configurado en el servidor.
   * @returns Información observable del proveedor y su configuración.
   */
  getDatabaseInfo(): Observable<DatabaseInfoResponse> {
    return this.http.get<DatabaseInfoResponse>('/api/system/database-info');
  }

  /**
   * Obtiene las métricas agregadas del tablero para una territorial.
   * @param region Territorial opcional; «Todas las territoriales» no agrega filtro.
   * @returns Métricas observables del tablero.
   */
  getDashboard(region?: string): Observable<ApiDashboardMetrics> {
    let params = new HttpParams();
    if (region && region !== 'Todas las territoriales') {
      params = params.set('region', region);
    }
    return this.http.get<ApiDashboardMetrics>('/api/system/dashboard', { params });
  }
}
