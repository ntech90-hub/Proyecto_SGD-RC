import { Injectable, signal } from '@angular/core';
import { RoleId } from '../../models/sgdrc.models';

@Injectable({ providedIn: 'root' })
/** Conserva los valores de identidad y autorización que adjunta el interceptor HTTP. */
export class SessionHeaderState {
  readonly username = signal<string>('ricardo.grzon');
  readonly roleCode = signal<RoleId>('ADMIN_DOCUMENTAL');
  readonly bearerToken = signal<string | null>(null);
}
