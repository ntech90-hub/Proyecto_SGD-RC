import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { AppShell } from './components/app-shell';
import { Login } from './components/login';
import { SgdrcStore } from './services/sgdrc-store';

@Component({
  selector: 'app-root',
  imports: [Login, AppShell],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (store.authenticated()) {
      <app-shell />
    } @else {
      <app-login />
    }
  `,
})
/** Selecciona la vista raíz según el estado de autenticación de la sesión. */
export class App {
  readonly store = inject(SgdrcStore);
}
