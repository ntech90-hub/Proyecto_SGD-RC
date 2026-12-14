import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { NAV_ITEMS, ROLE_PRESETS } from '../data/sgdrc-seed';
import { PageId, RoleId } from '../models/sgdrc.models';
import { SgdrcStore } from '../services/sgdrc-store';
import { EsapMark } from './esap-mark';
import { ModalDialog } from './modal-dialog';
import { StatusBadge } from './status-badge';
import { PwaInstallButton } from './pwa-install-button';
import { DashboardPage } from '../pages/dashboard';
import { TerritoriesPage } from '../pages/territories';
import { ProgramsPage } from '../pages/programs';
import { ExpedientesPage } from '../pages/expedientes';
import { DocumentsPage } from '../pages/documents';
import { ReviewPage } from '../pages/review';
import { ContractorsPage } from '../pages/contractors';
import { TrdPage } from '../pages/trd';
import { AuditPage } from '../pages/audit';
import { MigrationPage } from '../pages/migration';
import { UserGuidePage } from '../pages/user-guide';

@Component({
  selector: 'app-shell',
  imports: [
    MatIconModule,
    EsapMark,
    ModalDialog,
    StatusBadge,
    PwaInstallButton,
    DashboardPage,
    TerritoriesPage,
    ProgramsPage,
    ExpedientesPage,
    DocumentsPage,
    ReviewPage,
    ContractorsPage,
    TrdPage,
    AuditPage,
    MigrationPage,
    UserGuidePage,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(window:keydown)': 'onGlobalKeydown($event)',
  },
  template: `
    <div class="app-shell">
      <aside class="sidebar" [class.open]="sidebarOpen()">
        <div class="sidebar-brand">
          <app-esap-mark [compact]="true" [inverted]="true" />
          <div>
            <strong>SGDRC</strong>
            <span>Gestión documental</span>
          </div>
        </div>

        <nav aria-label="Navegación principal SGDRC">
          @for (item of navItems; track item.id) {
            <div>
              @if (item.group) {
                <span class="nav-group">{{ item.group }}</span>
              }
              <button
                type="button"
                [class.active]="store.currentPage() === item.id"
                (click)="go(item.id)"
              >
                <mat-icon class="mat-ico">{{ item.icon }}</mat-icon>
                <span>{{ item.label }}</span>
                @if (item.id === 'revision' && store.pendingReviewsCount() > 0) {
                  <b>{{ store.pendingReviewsCount() }}</b>
                }
              </button>
              @if (item.dividerAfter) {
                <div class="nav-rule"></div>
              }
            </div>
          }
        </nav>

        <div class="sidebar-help">
          <mat-icon class="mat-ico">verified_user</mat-icon>
          <div>
            <strong>Repositorio protegido</strong>
            <span>{{ store.apiHealth()?.service || 'SMB · SHA-256 activo' }}</span>
          </div>
        </div>

        <button class="logout-button" type="button" (click)="store.logout()">
          <mat-icon class="mat-ico">logout</mat-icon>
          Cerrar sesión
        </button>
      </aside>

      <div class="main-area">
        <header class="topbar">
          <button
            class="menu-button"
            type="button"
            aria-label="Abrir menú lateral"
            (click)="sidebarOpen.set(!sidebarOpen())"
          >
            <mat-icon>menu</mat-icon>
          </button>

          <div class="breadcrumb">
            <span>SGDRC</span>
            <mat-icon class="mat-ico">chevron_right</mat-icon>
            <strong>{{ currentTitle() }}</strong>
          </div>

          <div class="top-actions">
            <app-pwa-install-button [compact]="true" />
            <button class="top-search" type="button" (click)="searchOpen.set(true)">
              <mat-icon class="mat-ico">search</mat-icon>
              <span>Buscar en el sistema...</span>
              <kbd>Ctrl K</kbd>
            </button>

            <button
              class="notification-button"
              type="button"
              aria-label="Alertas del sistema"
              (click)="notificationsOpen.set(!notificationsOpen()); roleMenuOpen.set(false)"
            >
              <mat-icon class="mat-ico">notifications</mat-icon>
              @if (store.pendingReviewsCount() > 0) {
                <i></i>
              }
            </button>

            <button
              class="user-profile"
              type="button"
              aria-label="Cambiar rol o ver perfil"
              (click)="roleMenuOpen.set(!roleMenuOpen()); notificationsOpen.set(false)"
            >
              <span>{{ store.currentUser().initials }}</span>
              <div>
                <strong>{{ store.currentUser().fullName }}</strong>
                <small>{{ store.currentUser().roleName }}</small>
              </div>
              <mat-icon class="mat-ico">expand_more</mat-icon>
            </button>

            @if (notificationsOpen()) {
              <div class="absolute right-0 top-14 w-80 bg-white border border-slate-200 rounded-lg shadow-lg p-3 z-50">
                <div class="flex items-center justify-between pb-2 mb-2 border-b border-slate-100">
                  <strong class="text-xs font-black text-slate-800">Notificaciones activas</strong>
                  <button type="button" class="link-button" (click)="notificationsOpen.set(false)">Cerrar</button>
                </div>
                <div class="flex flex-col gap-2 text-xs">
                  <button
                    type="button"
                    class="text-left p-2 rounded hover:bg-slate-50 border border-slate-100"
                    (click)="go('revision'); notificationsOpen.set(false)"
                  >
                    <strong class="block text-slate-800">{{ store.pendingReviewsCount() }} documento(s) en revisión</strong>
                    <span class="text-slate-500">Pendientes de aval técnico o territorial.</span>
                  </button>
                  <button
                    type="button"
                    class="text-left p-2 rounded hover:bg-slate-50 border border-slate-100"
                    (click)="go('migracion'); notificationsOpen.set(false)"
                  >
                    <strong class="block text-slate-800">{{ store.pendingLegacyCount() }} archivos de legado</strong>
                    <span class="text-slate-500">En bandeja de saneamiento TRD.</span>
                  </button>
                  <button
                    type="button"
                    class="text-left p-2 rounded hover:bg-slate-50 border border-slate-100"
                    (click)="go('auditoria'); notificationsOpen.set(false)"
                  >
                    <strong class="block text-emerald-700">Cadena SHA-256 íntegra</strong>
                    <span class="text-slate-500">{{ store.chainVerificationStatus().total }} eventos verificados sin alteraciones.</span>
                  </button>
                </div>
              </div>
            }

            @if (roleMenuOpen()) {
              <div class="absolute right-0 top-14 w-80 bg-white border border-slate-200 rounded-lg shadow-lg p-3 z-50">
                <div class="pb-2 mb-2 border-b border-slate-100">
                  <small class="text-[10px] font-black uppercase text-sky-700">Simulador RBAC Institucional</small>
                  <p class="text-xs text-slate-600 mt-0.5">{{ store.currentUser().scopeDescription }}</p>
                </div>
                <div class="flex flex-col gap-1">
                  @for (role of roleList; track role.roleId) {
                    <button
                      type="button"
                      class="w-full text-left px-2.5 py-2 rounded text-xs flex items-center justify-between hover:bg-sky-50"
                      [class.bg-sky-50]="store.currentUser().roleId === role.roleId"
                      [class.font-black]="store.currentUser().roleId === role.roleId"
                      (click)="selectRole(role.roleId)"
                    >
                      <span>{{ role.roleName }}</span>
                      @if (store.currentUser().roleId === role.roleId) {
                        <mat-icon class="mat-ico text-sky-700">check</mat-icon>
                      }
                    </button>
                  }
                </div>
              </div>
            }
          </div>
        </header>

        <main class="content">
          @switch (store.currentPage()) {
            @case ('dashboard') { <app-dashboard-page /> }
            @case ('territorios') { <app-territories-page /> }
            @case ('programas') { <app-programs-page /> }
            @case ('expedientes') { <app-expedientes-page /> }
            @case ('documentos') { <app-documents-page /> }
            @case ('revision') { <app-review-page /> }
            @case ('contratistas') { <app-contractors-page /> }
            @case ('trd') { <app-trd-page /> }
            @case ('auditoria') { <app-audit-page /> }
            @case ('migracion') { <app-migration-page /> }
            @case ('guia') { <app-user-guide-page /> }
          }
        </main>

        <footer class="app-footer">
          <span>SGDRC — ESAP · Gestión Documental de Registros Calificados</span>
          <span>Ley 594 de 2000 · Decreto 1330 de 2019 · Manual EI-MA-001 · SACES FV-PT-019</span>
        </footer>
      </div>

      @if (sidebarOpen()) {
        <button
          class="sidebar-backdrop"
          type="button"
          aria-label="Cerrar menú"
          (click)="sidebarOpen.set(false)"
        ></button>
      }

      <app-modal-dialog
        [open]="searchOpen()"
        eyebrow="Búsqueda rápida"
        title="Buscar en SGDRC — ESAP"
        (closed)="searchOpen.set(false)"
      >
        <div class="p-5 flex flex-col gap-3">
          <div class="search-box max-w-none">
            <mat-icon class="mat-ico">search</mat-icon>
            <input
              type="text"
              placeholder="Escribe código SNIES, nombre de programa o documento..."
              [value]="globalQuery()"
              (input)="onSearchInput($event)"
            />
          </div>
          <div class="max-h-72 overflow-y-auto flex flex-col gap-1.5">
            @for (item of searchResults(); track item.label + item.sub) {
              <button
                type="button"
                class="w-full text-left p-2.5 rounded border border-slate-200 hover:bg-sky-50 flex items-center justify-between text-xs"
                (click)="go(item.page); searchOpen.set(false)"
              >
                <div>
                  <strong class="block text-slate-800">{{ item.label }}</strong>
                  <span class="text-slate-500">{{ item.sub }}</span>
                </div>
                <app-status-badge [label]="item.tag" tone="blue" />
              </button>
            }
            @if (searchResults().length === 0) {
              <p class="text-xs text-slate-500 py-6 text-center">No se encontraron coincidencias.</p>
            }
          </div>
        </div>
      </app-modal-dialog>

      @if (store.toastMessage()) {
        <div class="toast" role="status">
          <mat-icon class="mat-ico text-emerald-400">check_circle</mat-icon>
          <span>{{ store.toastMessage() }}</span>
        </div>
      }
    </div>
  `,
})
/** Coordina navegación, sesión, avisos, búsqueda global y presentación de páginas. */
export class AppShell {
  readonly store = inject(SgdrcStore);
  readonly navItems = NAV_ITEMS;
  readonly roleList = Object.values(ROLE_PRESETS);

  readonly sidebarOpen = signal(false);
  readonly notificationsOpen = signal(false);
  readonly roleMenuOpen = signal(false);
  readonly searchOpen = signal(false);
  readonly globalQuery = signal('');

  readonly currentTitle = computed(
    () => this.navItems.find((item) => item.id === this.store.currentPage())?.label ?? 'SGDRC',
  );

  readonly searchResults = computed(() => {
    const q = this.globalQuery().trim().toLowerCase();
    const progMatches = this.store
      .programs()
      .filter((p) => !q || `${p.name} ${p.snies}`.toLowerCase().includes(q))
      .slice(0, 4)
      .map((p) => ({
        label: p.name,
        sub: `SNIES ${p.snies} · ${p.mode} · ${p.status}`,
        tag: 'Programa',
        page: 'programas' as PageId,
      }));

    const docMatches = this.store
      .documents()
      .filter((d) => !q || `${d.name} ${d.officialFilename} ${d.owner}`.toLowerCase().includes(q))
      .slice(0, 4)
      .map((d) => ({
        label: d.name,
        sub: `${d.officialFilename} · ${d.version}`,
        tag: 'Documento',
        page: 'documentos' as PageId,
      }));

    return [...progMatches, ...docMatches];
  });

  /** Navega al módulo solicitado y cierra el menú lateral para dispositivos móviles. */
  go(page: PageId): void {
    this.store.navigate(page);
    this.sidebarOpen.set(false);
  }

  /** Cierra el menú de roles y solicita al estado central cambiar la sesión activa. */
  async selectRole(roleId: RoleId): Promise<void> {
    this.roleMenuOpen.set(false);
    await this.store.switchRole(roleId);
  }

  /** Sincroniza el texto del campo de búsqueda global con su señal. */
  onSearchInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.globalQuery.set(input.value);
  }

  /** Abre o cierra la búsqueda global con Ctrl+K o Cmd+K. */
  onGlobalKeydown(event: KeyboardEvent): void {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      this.searchOpen.set(!this.searchOpen());
    }
  }
}
