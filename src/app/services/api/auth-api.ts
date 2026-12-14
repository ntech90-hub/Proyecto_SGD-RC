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

  /**
   * Autentica al usuario y obtiene su identidad, rol y permisos iniciales.
   * @param username Nombre de usuario institucional.
   * @param password Contraseña del usuario.
   * @returns Respuesta observable con la información de sesión.
   */
  login(username: string, password: string): Observable<LoginResponse> {
    return this.http.post<LoginResponse>('/api/auth/login', { username, password });
  }

  /**
   * Consulta la identidad asociada a la sesión actual.
   * @returns Respuesta observable con el perfil autenticado.
   */
  me(): Observable<AuthMeResponse> {
    return this.http.get<AuthMeResponse>('/api/auth/me');
  }

  /**
   * Obtiene los roles disponibles para la matriz RBAC.
   * @returns Lista observable de roles y permisos.
   */
  listRoles(): Observable<RbacRow[]> {
    return this.http.get<RbacRow[]>('/api/auth/roles');
  }

  /**
   * Registra un nuevo rol institucional.
   * @param payload Nombre, alcance y permisos del rol.
   * @returns Rol creado por la API.
   */
  createRole(payload: CreateRolePayload): Observable<RbacRow> {
    return this.http.post<RbacRow>('/api/auth/roles', payload);
  }
}
