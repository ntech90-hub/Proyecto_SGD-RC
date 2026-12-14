import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { BRAND_ASSETS } from '../data/brand-assets';
import { PwaState } from '../services/pwa';
import { ModalDialog } from './modal-dialog';

@Component({
  selector: 'app-pwa-install-button',
  imports: [MatIconModule, ModalDialog],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (pwa.updateAvailable()) {
      <button
        type="button"
        class="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 transition"
        (click)="pwa.activateUpdate()"
      >
        <mat-icon class="mat-ico">system_update</mat-icon>
        <span>Actualizar app</span>
      </button>
    }

    @if (!pwa.isInstalled()) {
      <button
        type="button"
        [class]="compact()
          ? 'inline-flex items-center gap-1.5 px-2.5 h-9 rounded-md border border-sky-200 bg-sky-50 text-sky-900 text-xs font-bold hover:bg-sky-100 transition'
          : 'inline-flex items-center justify-center gap-2 w-full mt-3 py-2.5 px-4 rounded-md border border-sky-200 bg-sky-50 text-sky-900 text-xs font-extrabold hover:bg-sky-100 transition'"
        [title]="pwa.isInstallable() ? 'Instalar SGDRC — ESAP como aplicación PWA' : 'Ver guía de instalación PWA'"
        (click)="handleInstallClick()"
      >
        <mat-icon class="mat-ico">{{ pwa.isIOS() ? 'ios_share' : 'install_desktop' }}</mat-icon>
        <span>{{ pwa.isInstallable() ? 'Instalar App' : 'App PWA' }}</span>
      </button>
    }

    @if (!pwa.isOnline()) {
      <div
        class="fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-lg bg-amber-600 px-3.5 py-2 text-xs font-bold text-white shadow-lg"
        role="status"
      >
        <mat-icon class="mat-ico">cloud_off</mat-icon>
        <span>Sin conexión · Modo caché PWA activo</span>
      </div>
    }

    <app-modal-dialog
      [open]="guideOpen()"
      eyebrow="Progressive Web App · SGDRC ESAP"
      [title]="pwa.isIOS() ? 'Instalar en iPhone / iPad (Safari)' : 'Instalar SGDRC — ESAP como aplicación'"
      (closed)="guideOpen.set(false)"
    >
      <div class="p-5 flex flex-col gap-4 text-xs text-slate-700">
        <div class="flex items-center gap-3 p-3 rounded-lg border border-slate-200 bg-slate-50">
          <img
            [src]="brandAssets.appIcon192"
            alt="Icono SGDRC ESAP"
            class="w-12 h-12 rounded-xl border border-slate-200 shrink-0"
            width="48"
            height="48"
          />
          <div>
            <strong class="block text-sm text-sky-950">SGDRC — ESAP</strong>
            <span class="text-slate-500">Aplicación Web Progresiva instalable en escritorio y dispositivos móviles.</span>
          </div>
        </div>

        @if (pwa.isIOS()) {
          <ol class="list-decimal pl-5 flex flex-col gap-2 leading-relaxed">
            <li>Pulsa el botón <strong>Compartir</strong> en la barra de Safari.</li>
            <li>Desplázate hacia abajo y selecciona <strong>Agregar a inicio</strong>.</li>
            <li>Confirma con <strong>Agregar</strong> para abrir SGDRC en ventana independiente.</li>
          </ol>
        } @else {
          <ol class="list-decimal pl-5 flex flex-col gap-2 leading-relaxed">
            <li>Si visualizas la app dentro de una vista previa embebida, ábrela en una pestaña directa del navegador.</li>
            <li>En Chrome o Edge, haz clic en el icono <strong>Instalar SGDRC — ESAP</strong> en la barra de direcciones (o menú <strong>Aplicaciones → Instalar esta página</strong>).</li>
            <li>Una vez instalada, se ejecutará en modo independiente (<span class="mono">standalone</span>) con caché local para recursos institucionales.</li>
          </ol>
        }
      </div>
      <div modal-footer class="modal-footer-bar">
        <span>Manifiesto y Service Worker activos.</span>
        <button type="button" class="primary-action" (click)="guideOpen.set(false)">Entendido</button>
      </div>
    </app-modal-dialog>
  `,
})
/** Presenta las acciones de instalación, actualización y ayuda de la PWA. */
export class PwaInstallButton {
  readonly pwa = inject(PwaState);
  readonly compact = input(false);
  readonly guideOpen = signal(false);
  readonly brandAssets = BRAND_ASSETS;

  /** Inicia la instalación nativa cuando está disponible; si no, abre la guía contextual. */
  async handleInstallClick(): Promise<void> {
    if (this.pwa.isInstallable()) {
      const outcome = await this.pwa.promptInstall();
      if (outcome !== 'unavailable') return;
    }
    this.guideOpen.set(true);
  }
}
