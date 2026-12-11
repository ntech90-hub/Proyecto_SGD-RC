import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { RbacRow, RoleId } from '../../models/sgdrc.models';

export interface LoginResponse {
  userId: string;
  username: string;
  fullName: string;
  roleCode: RoleId;
  roleName: string;
  territorialName: string;
  canApprove: boolean;
  canAdminTrd: boolean;
  canUpload: boolean;
}

export interface AuthMeResponse {
  userId: string;
  username: string;
  fullName: string;
  roleCode: RoleId;
  roleName: string;
  territorialId?: number;
  territorialCode?: string;
  hasNationalScope: boolean;
  isContractor: boolean;
}

export interface CreateRolePayload {
  name: string;
  documents: string;
  approve: string;
  closure: string;
  scope: string;
}

@Injectable({ providedIn: 'root' })
export class AuthApi {
  private readonly http = inject(HttpClient);

  login(username: string, password: string): Observable<LoginResponse> {
    return this.http.post<LoginResponse>('/api/auth/login', { username, password });
  }

  me(): Observable<AuthMeResponse> {
    return this.http.get<AuthMeResponse>('/api/auth/me');
  }

  listRoles(): Observable<RbacRow[]> {
    return this.http.get<RbacRow[]>('/api/auth/roles');
  }

  createRole(payload: CreateRolePayload): Observable<RbacRow> {
    return this.http.post<RbacRow>('/api/auth/roles', payload);
  }
}
