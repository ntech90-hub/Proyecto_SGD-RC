import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { SessionHeaderState } from './session-header-state';

/**
 * Adjunta la identidad de sesión y el token opcional a las solicitudes de la API SGDRC.
 * Las solicitudes que no pertenecen a `/api` continúan sin modificaciones.
 */
export const sgdrcHeadersInterceptor: HttpInterceptorFn = (req, next) => {
  if (!req.url.startsWith('/api')) {
    return next(req);
  }

  const session = inject(SessionHeaderState);
  let headers = req.headers
    .set('X-ESAP-User', session.username())
    .set('X-ESAP-Role', session.roleCode());

  const token = session.bearerToken();
  if (token) {
    headers = headers.set('Authorization', `Bearer ${token}`);
  }

  return next(req.clone({ headers }));
};
