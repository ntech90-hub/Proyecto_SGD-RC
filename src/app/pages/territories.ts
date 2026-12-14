import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  PLATFORM_ID,
  afterNextRender,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { firstValueFrom } from 'rxjs';
import type { Feature, GeoJsonObject, Geometry } from 'geojson';
import type * as LeafletTypes from 'leaflet';
import {
  DEPARTMENT_TO_TERRITORY,
  REGISTRATION_HISTORY,
  RESPONSIBLE_TEAM_SETS,
} from '../data/sgdrc-seed';
import { SgdrcStore } from '../services/sgdrc-store';
import { TerritorialDetailDto, TerritoriesApi } from '../services/api';
import { EsapMark } from '../components/esap-mark';
import { PageHeader } from '../components/page-header';
import { BadgeTone, StatusBadge } from '../components/status-badge';

@Component({
  selector: 'app-territories-page',
  imports: [MatIconModule, EsapMark, PageHeader, StatusBadge],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page-header
      eyebrow="Cobertura nacional · 17 territoriales"
      title="Mapa territorial ESAP"
      description="Selecciona una territorial para consultar sus procesos de Registro Calificado."
    >
      <div actions>
        <app-status-badge
          [label]="selectedTerritory().alerts ? selectedTerritory().alerts + ' alertas activas' : 'Sin alertas críticas'"
          [tone]="selectedTerritory().alerts > 1 ? 'red' : selectedTerritory().alerts === 1 ? 'orange' : 'green'"
        />
      </div>
    </app-page-header>

    <div class="territory-subnav">
      <button
        type="button"
        [class.active]="section() === 'mapa'"
        (click)="section.set('mapa')"
      >
        <mat-icon class="mat-ico">map</mat-icon>
        Mapa y procesos
      </button>
      <button
        type="button"
        [class.active]="section() === 'historico'"
        (click)="section.set('historico')"
      >
        <mat-icon class="mat-ico">verified_user</mat-icon>
        Histórico de Registros Calificados
      </button>
    </div>

    @if (section() === 'mapa') {
      <div class="territory-layout">
        <article class="panel map-panel">
          <div class="panel-head">
            <div>
              <h2>Regiones y presencia institucional</h2>
              <p>Silueta política de Colombia (MGN) y colores territoriales del Manual de Identidad Visual ESAP</p>
            </div>
            <span class="map-hint">Selecciona una región o territorial</span>
          </div>

          <div class="map-stage">
            <div #mapHost class="leaflet-map" aria-label="Mapa interactivo de las 17 territoriales ESAP"></div>
            <div class="map-brand-signature"><app-esap-mark /></div>
            <div class="offline-map-note">
              <mat-icon class="mat-ico">verified_user</mat-icon>
              <span>Mapa offline</span>
              <small>MGN 2018</small>
            </div>
            <div class="map-caption">
              <span [style.background]="selectedTerritory().color"></span>
              <div>
                <small>Territorial ({{ selectedTerritory().manualDependency }})</small>
                <strong>{{ selectedTerritory().name }}</strong>
              </div>
            </div>
          </div>
        </article>

        <aside class="panel territory-detail">
          <div class="territory-color-band" [style.background]="selectedTerritory().color"></div>
          <div class="territory-detail-body">
            <span class="eyebrow">Dirección territorial · Código {{ selectedTerritory().code }}</span>
            <h2>{{ selectedTerritory().name }}</h2>
            <p>{{ selectedTerritory().area }}</p>

            <div
              class="territory-campus-banner"
              [style.background]="'linear-gradient(125deg, #002e6d, ' + selectedTerritory().color + ')'"
            >
              <small>Sede ESAP · Dependencia {{ selectedTerritory().manualDependency }}</small>
              <strong>{{ selectedTerritory().name }}</strong>
              <span>{{ selectedTerritory().area }}</span>
            </div>

            <div class="territory-stats">
              <div><strong class="mono">{{ selectedTerritory().progress }}%</strong><span>Avance documental</span></div>
              <div><strong class="mono">{{ activeExpedientesDisplay() }}</strong><span>Expedientes activos</span></div>
              <div><strong class="mono">{{ selectedTerritory().alerts }}</strong><span>Alertas</span></div>
            </div>

            <div class="regional-progress">
              <div>
                <span>Completitud regional</span>
                <b class="mono">{{ selectedTerritory().progress }}%</b>
              </div>
              <div class="progress">
                <i [style.width.%]="selectedTerritory().progress" [style.background]="selectedTerritory().color"></i>
              </div>
            </div>

            <div class="regional-processes">
              <h3>Procesos en curso</h3>
              @for (proc of selectedTerritory().processes; track proc; let idx = $index) {
                <button type="button" (click)="openProcess(proc)">
                  <span [style.border-color]="selectedTerritory().color" [style.color]="selectedTerritory().color">
                    {{ idx + 1 }}
                  </span>
                  <div>
                    <strong>{{ proc }}</strong>
                    <small>{{ idx === 0 ? 'En revisión documental' : 'En elaboración' }}</small>
                  </div>
                  <mat-icon class="mat-ico">chevron_right</mat-icon>
                </button>
              }
            </div>

            <button
              type="button"
              class="territory-button"
              [style.background]="selectedTerritory().color"
              (click)="goToExpedientes()"
            >
              Ver todos los expedientes <mat-icon class="mat-ico">arrow_forward</mat-icon>
            </button>
          </div>
        </aside>
      </div>

      <section class="panel territory-team-panel">
        <div class="team-panel-head">
          <div>
            <span class="eyebrow">Equipo responsable</span>
            <h2>Responsables del Registro Calificado</h2>
            <p>
              Funcionarios y colaboradores vinculados al proceso seleccionado en {{ selectedTerritory().name }}
              @if (liveDetail(); as detail) {
                · {{ detail.activeContractorsCount }} contratista(s) CPS activos en API
              }
            </p>
          </div>
          <app-status-badge label="4 integrantes" tone="green" />
        </div>

        <div class="process-selector">
          <span>Registro / proceso</span>
          <div>
            @for (proc of selectedTerritory().processes; track proc; let idx = $index) {
              <button
                type="button"
                [class.active]="selectedProcessIndex() === idx"
                (click)="selectedProcessIndex.set(idx)"
              >
                <i [style.background]="selectedTerritory().color"></i>
                {{ proc }}
              </button>
            }
          </div>
        </div>

        <div class="responsible-team-grid">
          @for (person of responsibleTeam(); track person.email) {
            <article class="responsible-card">
              <div class="staff-avatar">
                {{ person.initials }}
                <span class="role-indicator" [class]="'role-' + person.role.toLowerCase()"></span>
              </div>
              <div class="staff-copy">
                <app-status-badge [label]="person.role" [tone]="roleBadgeTone(person.role)" />
                <h3>{{ person.name }}</h3>
                <p>{{ person.relation }}</p>
                <a [href]="'mailto:' + person.email">&#64; {{ person.email }}</a>
              </div>
            </article>
          }
        </div>
      </section>

      <div class="panel regional-palette">
        <div>
          <h2>Identidad de las 17 territoriales</h2>
          <p>Paleta oficial y códigos de dependencia del Manual SGD EI-MA-001.</p>
        </div>
        <div class="palette-list">
          @for (t of territories(); track t.id) {
            <button
              type="button"
              [class.active]="selectedId() === t.id"
              [title]="t.name"
              (click)="selectTerritory(t.id)"
            >
              <i [style.background]="t.color"></i>
              <span>{{ shortTerritoryName(t.name) }}</span>
            </button>
          }
        </div>
      </div>
    } @else {
      <section class="history-section">
        <div class="history-toolbar panel">
          <div>
            <span class="eyebrow">Seguimiento de vigencias</span>
            <h2>Histórico territorial de Registros Calificados</h2>
            <p>Consulta otorgamientos, vencimientos y fechas límite de radicación de renovación.</p>
          </div>
          <label>
            Dirección territorial
            <select [value]="selectedId()" (change)="onTerritorySelect($event)">
              @for (t of territories(); track t.id) {
                <option [value]="t.id">{{ t.name }}</option>
              }
            </select>
          </label>
        </div>

        <div class="history-semaphore">
          <article><i class="green"></i><div><strong class="mono">{{ historyCounts().green }}</strong><span>En tiempo</span><small>Más de 18 meses</small></div></article>
          <article><i class="yellow"></i><div><strong class="mono">{{ historyCounts().yellow }}</strong><span>Alerta preventiva</span><small>Entre 13 y 18 meses</small></div></article>
          <article><i class="red"></i><div><strong class="mono">{{ historyCounts().red }}</strong><span>Renovación prioritaria</span><small>12 meses o menos</small></div></article>
        </div>

        <div class="panel history-panel">
          <div class="history-territory-head" [style.border-color]="selectedTerritory().color">
            <div>
              <i [style.background]="selectedTerritory().color"></i>
              <span>
                <small>Dirección Territorial · {{ selectedTerritory().manualDependency }}</small>
                <strong>{{ selectedTerritory().name }}</strong>
              </span>
            </div>
            <app-status-badge [label]="historicalEntries().length + ' registros'" tone="blue" />
          </div>

          @if (historicalEntries().length === 0) {
            <div class="history-empty">
              <mat-icon class="text-slate-400">folder_open</mat-icon>
              <h3>Sin registros históricos cargados</h3>
              <p>Esta territorial aún no tiene ciclos de Registro Calificado asociados en el tablero histórico.</p>
            </div>
          } @else {
            <div class="history-records">
              @for (entry of historicalEntries(); track entry.snies) {
                <article class="history-record">
                  <div class="history-record-main">
                    <span class="semaphore-light" [class]="historyTone(entry.days)"></span>
                    <div>
                      <span class="record-code mono">SNIES {{ entry.snies }}</span>
                      <h3>{{ entry.program }}</h3>
                      <p>{{ entry.resolution }} · {{ entry.cycle }}</p>
                    </div>
                    <div class="days-card" [class]="historyTone(entry.days)">
                      <strong class="mono">{{ entry.days }}</strong>
                      <span>días para enviar renovación</span>
                    </div>
                  </div>
                  <div class="registration-timeline">
                    <div class="done">
                      <i><mat-icon class="mat-ico">check</mat-icon></i>
                      <span><small>Registro otorgado</small><strong>{{ entry.obtained }}</strong></span>
                    </div>
                    <div>
                      <i></i>
                      <span><small>Fecha límite de renovación</small><strong>{{ entry.renewal }}</strong></span>
                    </div>
                    <div>
                      <i></i>
                      <span><small>Vencimiento del registro</small><strong>{{ entry.expires }}</strong></span>
                    </div>
                  </div>
                  <div class="history-record-footer">
                    <app-status-badge
                      [label]="historyTone(entry.days) === 'green' ? 'En tiempo' : historyTone(entry.days) === 'yellow' ? 'Alerta preventiva' : 'Renovación prioritaria'"
                      [tone]="historyTone(entry.days) === 'green' ? 'green' : historyTone(entry.days) === 'yellow' ? 'orange' : 'red'"
                    />
                    <button type="button" (click)="store.navigate('expedientes')">
                      Abrir expedientes asociados <mat-icon class="mat-ico">chevron_right</mat-icon>
                    </button>
                  </div>
                </article>
              }
            </div>
          }
        </div>
      </section>
    }
  `,
})
/** Muestra información territorial, historial, responsables y mapa interactivo. */
export class TerritoriesPage {
  readonly store = inject(SgdrcStore);
  private readonly territoriesApi = inject(TerritoriesApi);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly mapHost = viewChild<ElementRef<HTMLDivElement>>('mapHost');

  readonly territories = this.store.territories;
  readonly selectedId = signal('central');
  readonly section = signal<'mapa' | 'historico'>('mapa');
  readonly selectedProcessIndex = signal(0);
  readonly liveDetail = signal<TerritorialDetailDto | null>(null);

  private leafletLib: typeof LeafletTypes | null = null;
  private mapInstance: LeafletTypes.Map | null = null;
  private geoJsonLayer: LeafletTypes.GeoJSON | null = null;
  private markersById = new Map<string, LeafletTypes.CircleMarker>();

  readonly selectedTerritory = computed(
    () => this.territories().find((t) => t.id === this.selectedId()) ?? this.territories()[0],
  );

  readonly activeExpedientesDisplay = computed(() => {
    const detail = this.liveDetail();
    const sel = this.selectedTerritory();
    if (detail && detail.territorial.code === sel.code) {
      return Math.max(sel.cases, detail.territorial.activeExpedientesCount);
    }
    return sel.activeExpedientesCount ? Math.max(sel.cases, sel.activeExpedientesCount) : sel.cases;
  });

  readonly responsibleTeam = computed(
    () => RESPONSIBLE_TEAM_SETS[this.selectedProcessIndex() % RESPONSIBLE_TEAM_SETS.length],
  );

  readonly historicalEntries = computed(() =>
    REGISTRATION_HISTORY.filter((h) => h.territory === this.selectedId()),
  );

  readonly historyCounts = computed(() => {
    const counts = { green: 0, yellow: 0, red: 0 };
    for (const item of REGISTRATION_HISTORY) {
      counts[this.historyTone(item.days)] += 1;
    }
    return counts;
  });

  /** Prepara el mapa y solicita el detalle de la territorial inicial tras renderizar. */
  constructor() {
    afterNextRender(() => {
      if (isPlatformBrowser(this.platformId)) {
        void this.initLeafletMap();
        void this.fetchTerritoryDetail(this.selectedTerritory().code, this.selectedId());
      }
    });
  }

  /** Carga el detalle remoto y evita aplicar respuestas obsoletas de otra selección. */
  private async fetchTerritoryDetail(code: string, expectedId: string): Promise<void> {
    if (!this.store.authenticated()) return;
    try {
      const detail = await firstValueFrom(this.territoriesApi.getByCode(code));
      if (this.selectedId() === expectedId) {
        this.liveDetail.set(detail);
      }
    } catch {
      // Keep local territorial metadata on offline fallback
    }
  }

  /** Importa Leaflet y crea el mapa GeoJSON con marcadores seleccionables. */
  private async initLeafletMap(): Promise<void> {
    const host = this.mapHost()?.nativeElement;
    if (!host) return;

    const L = await import('leaflet');
    this.leafletLib = L;

    const map = L.map(host, {
      zoomControl: false,
      dragging: false,
      scrollWheelZoom: false,
      doubleClickZoom: false,
      touchZoom: false,
      boxZoom: false,
      keyboard: false,
      attributionControl: false,
    });
    this.mapInstance = map;

    map.fitBounds(
      [
        [-4.5, -82],
        [13.7, -66.4],
      ],
      { padding: [26, 26] },
    );

    const response = await fetch('/assets/aistudio/colombia-departments_abcf9299.json');
    const geojson = (await response.json()) as GeoJsonObject;
    const allTerritories = this.territories();

    this.geoJsonLayer = L.geoJSON(geojson, {
      style: (feature) => this.styleDepartment(feature as Feature<Geometry, { DPTO_CNMBR: string }>),
      onEachFeature: (feature, layer) => {
        const props = (feature as Feature<Geometry, { DPTO_CNMBR: string }>).properties;
        const territoryId = DEPARTMENT_TO_TERRITORY[props?.DPTO_CNMBR ?? ''] ?? 'central';
        const terr = allTerritories.find((t) => t.id === territoryId) ?? allTerritories[0];
        layer.bindTooltip(`<strong>${props?.DPTO_CNMBR ?? ''}</strong><br/><span>${terr.name}</span>`, {
          sticky: true,
          className: 'department-tooltip',
        });
        layer.on('click', () => this.selectTerritory(territoryId));
      },
    }).addTo(map);

    for (const terr of allTerritories) {
      const marker = L.circleMarker(terr.coords, {
        radius: terr.id === this.selectedId() ? 9 : 6,
        color: '#ffffff',
        weight: terr.id === this.selectedId() ? 3 : 2,
        fillColor: terr.color,
        fillOpacity: 1,
      })
        .bindTooltip(`<strong>${terr.name}</strong><br/><span>${terr.cases} expedientes activos</span>`, {
          direction: 'top',
          offset: [0, -7],
        })
        .on('click', () => this.selectTerritory(terr.id))
        .addTo(map);
      this.markersById.set(terr.id, marker);
    }
  }

  /** Calcula el estilo cartográfico de un departamento según su territorial y selección. */
  private styleDepartment(feature?: Feature<Geometry, { DPTO_CNMBR: string }>): LeafletTypes.PathOptions {
    const dptoName = feature?.properties?.DPTO_CNMBR ?? '';
    const territoryId = DEPARTMENT_TO_TERRITORY[dptoName] ?? 'central';
    const allTerritories = this.territories();
    const terr = allTerritories.find((t) => t.id === territoryId) ?? allTerritories[0];
    const isSel = territoryId === this.selectedId();
    return {
      color: isSel ? '#002E6D' : '#ffffff',
      weight: isSel ? 2.4 : 1.1,
      fillColor: terr.color,
      fillOpacity: isSel ? 0.88 : 0.62,
    };
  }

  /** Selecciona una territorial y sincroniza mapa, marcadores e información remota. */
  selectTerritory(id: string): void {
    this.selectedId.set(id);
    this.selectedProcessIndex.set(0);
    if (this.geoJsonLayer) {
      this.geoJsonLayer.setStyle((feature) =>
        this.styleDepartment(feature as Feature<Geometry, { DPTO_CNMBR: string }>),
      );
    }
    for (const [tid, marker] of this.markersById.entries()) {
      marker.setRadius(tid === id ? 9 : 6);
      marker.setStyle({ weight: tid === id ? 3 : 2 });
    }
    const terr = this.territories().find((t) => t.id === id);
    if (terr && isPlatformBrowser(this.platformId)) {
      void this.fetchTerritoryDetail(terr.code, id);
    }
  }

  /** Determina el tono de la insignia según el rol del responsable territorial. */
  roleBadgeTone(role: string): BadgeTone {
    if (role === 'Contratista') return 'orange';
    if (role === 'Director') return 'blue';
    if (role === 'Coordinadora') return 'green';
    return 'gray';
  }

  /** Acorta el nombre territorial para presentarlo en espacios reducidos. */
  shortTerritoryName(name: string): string {
    return name.split(',')[0].replace(' y Alto Putumayo', '');
  }

  /** Clasifica la vigencia histórica por días restantes o transcurridos. */
  historyTone(days: number): 'green' | 'yellow' | 'red' {
    if (days <= 365) return 'red';
    if (days <= 540) return 'yellow';
    return 'green';
  }

  /** Procesa el cambio de selección originado por el selector de territoriales. */
  onTerritorySelect(event: Event): void {
    const select = event.target as HTMLSelectElement;
    this.selectTerritory(select.value);
  }

  /** Informa qué proceso fue seleccionado desde el panel territorial. */
  openProcess(proc: string): void {
    this.store.notify(`Proceso territorial seleccionado: ${proc}`);
  }

  /** Navega desde el detalle territorial al módulo de expedientes. */
  goToExpedientes(): void {
    this.store.navigate('expedientes');
  }
}
