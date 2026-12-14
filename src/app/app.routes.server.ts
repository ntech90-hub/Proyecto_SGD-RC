import {RenderMode, ServerRoute} from '@angular/ssr';

/** Renderiza mediante prerender las rutas atendidas por la aplicación Angular. */
export const serverRoutes: ServerRoute[] = [
  {
    path: '**',
    renderMode: RenderMode.Prerender,
  },
];
