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

  getHealth(): Observable<ApiHealthInfo> {
    return this.http.get<ApiHealthInfo>('/api/system/health');
  }

  getDatabaseInfo(): Observable<DatabaseInfoResponse> {
    return this.http.get<DatabaseInfoResponse>('/api/system/database-info');
  }

  getDashboard(region?: string): Observable<ApiDashboardMetrics> {
    let params = new HttpParams();
    if (region && region !== 'Todas las territoriales') {
      params = params.set('region', region);
    }
    return this.http.get<ApiDashboardMetrics>('/api/system/dashboard', { params });
  }
}
