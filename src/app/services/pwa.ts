import { isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, computed, inject, isDevMode, signal } from '@angular/core';
import { SwUpdate } from '@angular/service-worker';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

@Injectable({ providedIn: 'root' })
/** Mantiene el estado de instalación, conectividad y actualizaciones de la PWA. */
export class PwaState {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly swUpdate = inject(SwUpdate, { optional: true });

  private readonly deferredPrompt = signal<BeforeInstallPromptEvent | null>(null);
  readonly isInstalled = signal(false);
  readonly isIOS = signal(false);
  readonly isOnline = signal(true);
  readonly swActive = signal(false);
  readonly updateAvailable = signal(false);

  readonly isInstallable = computed(() => this.deferredPrompt() !== null);

  /** Detecta el entorno del navegador, la conectividad y el estado del service worker. */
  constructor() {
    if (!isPlatformBrowser(this.platformId)) return;

    const standaloneMatch = window.matchMedia('(display-mode: standalone)').matches;
    const iosStandalone = (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    this.isInstalled.set(standaloneMatch || iosStandalone);

    const ua = window.navigator.userAgent.toLowerCase();
    this.isIOS.set(/iphone|ipad|ipod/.test(ua));
    this.isOnline.set(window.navigator.onLine);

    window.addEventListener('beforeinstallprompt', (event) => {
      event.preventDefault();
      this.deferredPrompt.set(event as BeforeInstallPromptEvent);
    });

    window.addEventListener('appinstalled', () => {
      this.isInstalled.set(true);
      this.deferredPrompt.set(null);
    });

    window.addEventListener('online', () => this.isOnline.set(true));
    window.addEventListener('offline', () => this.isOnline.set(false));

    if (isDevMode() && 'serviceWorker' in window.navigator) {
      void window.navigator.serviceWorker
        .register('/sw.js', { scope: '/' })
        .then(() => this.swActive.set(true))
        .catch(() => this.swActive.set(false));
    } else if (this.swUpdate?.isEnabled) {
      this.swActive.set(true);
      this.swUpdate.versionUpdates.subscribe((evt) => {
        if (evt.type === 'VERSION_READY') {
          this.updateAvailable.set(true);
        }
      });
    }
  }

  /**
   * Muestra el diálogo nativo de instalación cuando el navegador lo permite.
   * @returns Resultado de instalación o `unavailable` si no existe un diálogo disponible.
   */
  async promptInstall(): Promise<'accepted' | 'dismissed' | 'unavailable'> {
    const promptEvent = this.deferredPrompt();
    if (!promptEvent) return 'unavailable';

    await promptEvent.prompt();
    const { outcome } = await promptEvent.userChoice;
    if (outcome === 'accepted') {
      this.isInstalled.set(true);
      this.deferredPrompt.set(null);
    }
    return outcome;
  }

  /** Activa la versión nueva del service worker y recarga la vista del navegador. */
  async activateUpdate(): Promise<void> {
    if (this.swUpdate?.isEnabled) {
      await this.swUpdate.activateUpdate();
    }
    if (isPlatformBrowser(this.platformId)) {
      window.location.reload();
    }
  }
}
