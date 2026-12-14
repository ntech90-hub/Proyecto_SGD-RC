import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { EsapMark } from './esap-mark';
import { PwaInstallButton } from './pwa-install-button';
import { SgdrcStore } from '../services/sgdrc-store';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, MatIconModule, EsapMark, PwaInstallButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <main class="login-page">
      <section class="login-brand-panel">
        <div class="login-orbits" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></div>
        <div class="login-brand-top"><app-esap-mark [inverted]="true" /></div>
        <div class="login-message">
          <span class="product-tag">SGDRC — ESAP</span>
          <h1>Gestión documental<br />con trazabilidad total.</h1>
          <p>
            Una ventanilla única para proteger la memoria académica de la ESAP y asegurar cada trámite de
            Registro Calificado, Acreditación y Autoevaluación.
          </p>
          <div class="login-pillars">
            <span><mat-icon class="mat-ico">verified_user</mat-icon> Integridad SHA-256</span>
            <span><mat-icon class="mat-ico">account_tree</mat-icon> Cumplimiento TRD EI-MA-001</span>
          </div>
        </div>
        <p class="login-legal">Ley 594 de 2000 · Decreto 1330 de 2019 · Procedimiento SACES FV-PT-019</p>
      </section>

      <section class="login-form-panel">
        <form class="login-form" [formGroup]="form" (ngSubmit)="submit()">
          <div class="mobile-brand"><app-esap-mark /></div>
          <span class="form-kicker">Acceso institucional</span>
          <h2>Bienvenido al SGDRC</h2>
          <p class="form-intro">Utiliza las credenciales asignadas para el entorno SGDRC — ESAP.</p>

          <label>
            Usuario
            <div class="field">
              <span>&#64;</span>
              <input
                formControlName="username"
                placeholder="Nombre del usuario"
                type="text"
                autocomplete="username"
              />
            </div>
          </label>

          <label>
            Contraseña
            <div class="field">
              <mat-icon class="mat-ico">lock</mat-icon>
              <input
                formControlName="password"
                placeholder="••••••••••"
                type="password"
                autocomplete="current-password"
              />
            </div>
          </label>

          @if (error()) {
            <div class="login-error">{{ error() }}</div>
          }

          <div class="form-options">
            <label class="remember">
              <input type="checkbox" formControlName="remember" />
              Mantener sesión
            </label>
            <button type="button" (click)="showHelpNote()">¿Olvidaste tu contraseña?</button>
          </div>

          <button class="login-button" type="submit" [disabled]="submitting()">
            {{ submitting() ? 'Validando acceso en API...' : 'Ingresar al sistema' }}
            <mat-icon class="mat-ico">arrow_forward</mat-icon>
          </button>

          <button class="demo-button" type="button" (click)="fillDemo()">
            Completar credenciales de Ricardo
          </button>

          <div class="secure-note">
            <mat-icon class="mat-ico">verified_user</mat-icon>
            <span>Conexión segura. Autenticación institucional habilitada para el entorno SGDRC.</span>
          </div>

          <app-pwa-install-button />
        </form>
      </section>
    </main>
  `,
})
/** Presenta el formulario de autenticación y comunica el resultado a la aplicación. */
export class Login {
  private readonly store = inject(SgdrcStore);
  readonly error = signal('');
  readonly submitting = signal(false);

  readonly form = new FormGroup({
    username: new FormControl('', { nonNullable: true }),
    password: new FormControl('', { nonNullable: true }),
    remember: new FormControl(true, { nonNullable: true }),
  });

  /** Completa las credenciales de demostración disponibles en el entorno de la app. */
  fillDemo(): void {
    this.form.patchValue({
      username: 'ricardo grzon bello',
      password: 'ricardo grzon bello',
    });
    this.error.set('');
  }

  /** Muestra instrucciones para solicitar ayuda con el acceso. */
  showHelpNote(): void {
    this.error.set('Solicite restablecimiento en Mesa de Servicio TI ESAP o use "Completar credenciales de Ricardo".');
  }

  /** Valida los campos y delega la autenticación al estado central. */
  async submit(): Promise<void> {
    const user = this.form.controls.username.value.trim();
    const pass = this.form.controls.password.value.trim();
    if (!user || !pass) {
      this.error.set('Ingresa usuario y contraseña institucional.');
      return;
    }

    this.submitting.set(true);
    this.error.set('');
    try {
      const result = await this.store.loginWithApi(user, pass);
      if (!result.ok) {
        this.error.set(result.error ?? 'El usuario o la contraseña no son correctos.');
      }
    } finally {
      this.submitting.set(false);
    }
  }
}
