import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { SessionHeaderState } from './session-header-state';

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
