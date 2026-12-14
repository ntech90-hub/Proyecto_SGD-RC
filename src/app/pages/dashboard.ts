import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import {
  ACCREDITATION_KPI_CONTENT,
  ACCREDITATION_PROGRAMS,
  CALENDAR_MONTHS,
  DASHBOARD_CALENDARS,
  EXPIRATION_ALERTS,
  QUALITY_FACTORS,
  REGISTRATION_RECORDS,
  SELF_EVALUATION_PROGRAMS,
} from '../data/sgdrc-seed';
import { DashboardView, PageId } from '../models/sgdrc.models';
import { SgdrcStore } from '../services/sgdrc-store';
import { RadarChart } from '../components/radar-chart';
import { PageHeader } from '../components/page-header';
import { ModalDialog } from '../components/modal-dialog';
import { DocumentPreviewCard, PreviewMetaRow } from '../components/document-preview-card';
import { StatusBadge } from '../components/status-badge';

type AccreditationKpiKey = keyof typeof ACCREDITATION_KPI_CONTENT;

@Component({
  selector: 'app-dashboard-page',
  imports: [MatIconModule, RadarChart, PageHeader, ModalDialog, DocumentPreviewCard, StatusBadge],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page-header
      eyebrow="Vista nacional · Programas académicos"
      [title]="headerTitle()"
      [description]="headerDescription()"
    >
      <div actions class="dashboard-heading-actions">
        <label class="select-label">
          Territorial
          <select [value]="store.dashboardRegion()" (change)="onRegionChange($event)">
            <option>Todas las territoriales</option>
            <option>Sede Central</option>
            <option>Antioquia</option>
            <option>Tolima</option>
            <option>Santander</option>
          </select>
        </label>
      </div>
    </app-page-header>

    <nav class="dashboard-view-switcher" aria-label="Vistas del tablero de control">
      <div class="dashboard-view-option" [class.active]="dashboardView() === 'registro'">
        <button type="button" class="dashboard-view-main" (click)="changeView('registro')">
          <span class="mono">01</span>
          <div>
            <strong>Registro Calificado</strong>
            <small>Documento maestro y MEN</small>
          </div>
        </button>
        <button type="button" class="dashboard-view-calendar" (click)="openCalendar('registro')">
          <mat-icon class="mat-ico">calendar_today</mat-icon>
          <span>Ver calendario</span>
        </button>
      </div>

      <div class="dashboard-view-option" [class.active]="dashboardView() === 'acreditacion'">
        <button type="button" class="dashboard-view-main" (click)="changeView('acreditacion')">
          <span class="mono">02</span>
          <div>
            <strong>Acreditación</strong>
            <small>SACES-CNA y vigencias</small>
          </div>
        </button>
        <button type="button" class="dashboard-view-calendar" (click)="openCalendar('acreditacion')">
          <mat-icon class="mat-ico">calendar_today</mat-icon>
          <span>Ver calendario</span>
        </button>
      </div>

      <div class="dashboard-view-option" [class.active]="dashboardView() === 'autoevaluacion'">
        <button type="button" class="dashboard-view-main" (click)="changeView('autoevaluacion')">
          <span class="mono">03</span>
          <div>
            <strong>Autoevaluación y Autorregulación</strong>
            <small>Etapas y mejoramiento</small>
          </div>
        </button>
        <button type="button" class="dashboard-view-calendar" (click)="openCalendar('autoevaluacion')">
          <mat-icon class="mat-ico">calendar_today</mat-icon>
          <span>Ver calendario</span>
        </button>
      </div>
    </nav>

    @if (dashboardView() === 'registro') {
      <div class="kpi-grid">
        <button type="button" class="kpi-card kpi-card-action" (click)="go('expedientes')">
          <div class="kpi-icon kpi-blue"><mat-icon>folder_open</mat-icon></div>
          <div>
            <strong class="mono">{{ activeExpedientesKpi() }}</strong>
            <span>Expedientes activos</span>
            <small>{{ totalProgramsKpi() }} programas registrados</small>
          </div>
          <mat-icon>chevron_right</mat-icon>
        </button>

        <button type="button" class="kpi-card kpi-card-action" (click)="go('revision')">
          <div class="kpi-icon kpi-orange"><mat-icon>fact_check</mat-icon></div>
          <div>
            <strong class="mono">{{ docsInReviewCount() }}</strong>
            <span>Documentos en revisión</span>
            <small>{{ store.pendingReviewsCount() }} pendientes de aval</small>
          </div>
          <mat-icon>chevron_right</mat-icon>
        </button>

        <button type="button" class="kpi-card kpi-card-action" (click)="go('documentos')">
          <div class="kpi-icon kpi-green"><mat-icon>description</mat-icon></div>
          <div>
            <strong class="mono">{{ docProgressPct() }}%</strong>
            <span>Avance documental</span>
            <small>Meta nacional 85%</small>
          </div>
          <mat-icon>chevron_right</mat-icon>
        </button>

        <button type="button" class="kpi-card kpi-card-action" (click)="expirationOpen.set(true)">
          <div class="kpi-icon kpi-red"><mat-icon>notifications_active</mat-icon></div>
          <div>
            <strong class="mono">7</strong>
            <span>Alertas de vencimiento</span>
            <small>3 alertas críticas</small>
          </div>
          <mat-icon>chevron_right</mat-icon>
        </button>
      </div>

      <div class="dashboard-grid">
        <article class="panel chart-panel">
          <div class="panel-head">
            <div>
              <h2>Avance por territorial</h2>
              <p>Porcentaje de completitud de expedientes activos</p>
            </div>
            <app-status-badge label="2026" tone="blue" />
          </div>
          <div class="bar-chart">
            @for (bar of territoryBars; track bar.name) {
              <div class="bar-item">
                <div class="bar-value mono">{{ bar.value }}%</div>
                <div class="bar-shell"><i [style.height.%]="bar.value"></i></div>
                <span>{{ bar.name }}</span>
              </div>
            }
          </div>
        </article>

        <article class="panel alert-panel">
          <div class="panel-head">
            <div>
              <h2>Semáforo de vencimientos</h2>
              <p>Registros próximos a vencer</p>
            </div>
            <button type="button" class="link-button" (click)="expirationOpen.set(true)">Ver detalle</button>
          </div>
          <button
            type="button"
            class="donut-row w-full border-0 bg-transparent text-left cursor-pointer"
            (click)="expirationOpen.set(true)"
          >
            <div class="donut">
              <div><strong class="mono">42</strong><span>programas</span></div>
            </div>
            <div class="legend">
              <span><i class="green"></i>24 En tiempo <b class="mono">57%</b></span>
              <span><i class="yellow"></i>11 Preventivos <b class="mono">26%</b></span>
              <span><i class="red"></i>7 Críticos <b class="mono">17%</b></span>
            </div>
          </button>
        </article>

        <article class="panel factor-panel">
          <div class="factor-panel-head">
            <div>
              <span class="eyebrow">Decreto 1330 de 2019</span>
              <h2>Ponderación de factores por Registro Calificado</h2>
              <p>Avance documental ponderado según cada condición de calidad y etapa del flujo.</p>
            </div>
            <label>
              Registro seleccionado
              <select [value]="recordId()" (change)="onRecordChange($event)">
                @for (item of registrationRecords; track item.id) {
                  <option [value]="item.id">{{ item.name }} · SNIES {{ item.id }}</option>
                }
              </select>
            </label>
          </div>

          <div class="record-summary">
            <div>
              <span class="record-code mono">SNIES {{ selectedRecord().id }}</span>
              <h3>{{ selectedRecord().name }}</h3>
              <p>{{ selectedRecord().type }} · {{ selectedRecord().region }}</p>
            </div>
            <div class="weighted-score">
              <strong class="mono">{{ weightedProgress() }}%</strong>
              <span>Avance ponderado</span>
              <small>{{ optimalFactorsCount() }} de 9 factores en nivel óptimo</small>
            </div>
          </div>

          <div class="record-flow">
            @for (stage of flowStages; track stage; let idx = $index) {
              <div
                class="record-flow-step"
                [class.done]="idx < selectedRecord().stage"
                [class.current]="idx === selectedRecord().stage"
              >
                <span>{{ idx < selectedRecord().stage ? '✓' : idx + 1 }}</span>
                <strong>{{ stage }}</strong>
              </div>
            }
          </div>

          <div class="factor-content">
            <div class="radar-wrap">
              <app-radar-chart [values]="selectedRecord().progress" />
              <div class="radar-key">
                <span><i class="actual"></i>Avance actual</span>
                <span><i class="target"></i>Meta esperada</span>
              </div>
            </div>

            <div class="factor-list">
              <div class="factor-list-head">
                <span>Factor de calidad</span>
                <span>Peso</span>
                <span>Avance</span>
                <span>Ponderado</span>
              </div>
              @for (factor of qualityFactors; track factor.code; let idx = $index) {
                <div class="factor-row">
                  <span>
                    <b class="mono">{{ factor.code }}</b>
                    <span>{{ factor.name }}</span>
                  </span>
                  <strong class="mono">{{ factor.weight }}%</strong>
                  <div>
                    <div class="progress"><i [style.width.%]="selectedRecord().progress[idx]"></i></div>
                    <small class="mono">{{ selectedRecord().progress[idx] }}%</small>
                  </div>
                  <strong class="mono" [class.factor-risk]="selectedRecord().progress[idx] < 60">
                    {{ factorContribution(factor.weight, selectedRecord().progress[idx]) }} pts
                  </strong>
                </div>
              }
            </div>
          </div>

          <div class="factor-footer">
            <span>La ponderación total de los factores equivale al 100% del Registro Calificado.</span>
            <div>
              <i></i> Óptimo ≥ 85%
              <i></i> En proceso 60–84%
              <i></i> Requiere atención &lt; 60%
            </div>
          </div>
        </article>

        <article class="panel activity-panel">
          <div class="panel-head">
            <div>
              <h2>Actividad reciente</h2>
              <p>Últimos movimientos del sistema</p>
            </div>
            <button type="button" class="link-button" (click)="go('auditoria')">Ver auditoría</button>
          </div>
          <div class="activity-list">
            @for (item of store.audits().slice(0, 4); track item.eventId) {
              <div>
                <span class="activity-dot" [class]="item.tone">
                  <mat-icon class="mat-ico">
                    {{ item.action === 'APROBACIÓN' ? 'check' : item.action === 'CHECK_OUT' ? 'lock' : 'description' }}
                  </mat-icon>
                </span>
                <p>
                  <strong>{{ item.action }}</strong> · {{ item.item }}
                  <small>{{ item.user }} · {{ item.time }}</small>
                </p>
              </div>
            }
          </div>
        </article>
      </div>
    } @else if (dashboardView() === 'acreditacion') {
      <div class="control-dashboard">
        @if (linkedAccreditationProgram(); as linked) {
          <section class="linked-accreditation-banner">
            <div>
              <span class="eyebrow">Proceso vinculado desde Programas Académicos</span>
              <h2>{{ linked.name }}</h2>
              <p>SNIES {{ linked.snies }} · {{ linked.level }} · {{ linked.mode }}</p>
            </div>
            <div>
              <app-status-badge [label]="linked.status" [tone]="linked.status === 'Vigente' ? 'green' : 'orange'" />
              <strong class="mono">{{ linked.progress }}%</strong>
              <span>avance del proceso</span>
            </div>
          </section>
        }

        <div class="kpi-grid">
          <button type="button" class="kpi-card kpi-card-action" (click)="selectedAccreditationKpi.set('accredited')">
            <div class="kpi-icon kpi-green"><mat-icon>verified</mat-icon></div>
            <div><strong class="mono">2</strong><span>Programas acreditados</span><small>Acreditación vigente</small></div>
            <mat-icon>chevron_right</mat-icon>
          </button>
          <button type="button" class="kpi-card kpi-card-action" (click)="selectedAccreditationKpi.set('eligible')">
            <div class="kpi-icon kpi-blue"><mat-icon>school</mat-icon></div>
            <div><strong class="mono">3</strong><span>Programas acreditables</span><small>1 inicia condiciones</small></div>
            <mat-icon>chevron_right</mat-icon>
          </button>
          <button type="button" class="kpi-card kpi-card-action" (click)="selectedAccreditationKpi.set('report')">
            <div class="kpi-icon kpi-orange"><mat-icon>description</mat-icon></div>
            <div><strong class="mono">1</strong><span>Informe por desarrollar</span><small>APT · prioridad alta</small></div>
            <mat-icon>chevron_right</mat-icon>
          </button>
          <button type="button" class="kpi-card kpi-card-action" (click)="selectedAccreditationKpi.set('plans')">
            <div class="kpi-icon kpi-red"><mat-icon>assignment_late</mat-icon></div>
            <div><strong class="mono">2</strong><span>Planes de mejoramiento</span><small>Seguimiento programado</small></div>
            <mat-icon>chevron_right</mat-icon>
          </button>
        </div>

        <section class="accreditation-overview">
          <article class="panel accreditation-flow-panel">
            <div class="panel-head">
              <div>
                <h2>Ruta nacional de acreditación</h2>
                <p>Hitos establecidos en la guía de seguimiento académico</p>
              </div>
              <app-status-badge label="CNA" tone="green" />
            </div>
            <div class="accreditation-flow">
              @for (stage of cnaStages; track stage; let idx = $index) {
                <div [class.done]="idx < 3" [class.current]="idx === 3">
                  <span>{{ idx < 3 ? '✓' : idx + 1 }}</span>
                  <strong>{{ stage }}</strong>
                  <small>{{ idx < 3 ? 'Completado' : idx === 3 ? 'En seguimiento' : 'Pendiente' }}</small>
                </div>
              }
            </div>
          </article>

          <article class="panel accreditation-alert">
            <span class="eyebrow">Próximo hito</span>
            <strong class="mono">2026-1</strong>
            <h3>Informe de autoevaluación APT</h3>
            <p>Preparar evidencias y consolidar el informe para la renovación de acreditación.</p>
            <div><span>Avance del informe</span><b class="mono">61%</b></div>
            <div class="progress"><i style="width: 61%"></i></div>
          </article>
        </section>

        <section class="panel accreditation-programs">
          <div class="panel-head">
            <div>
              <h2>Seguimiento de programas acreditables</h2>
              <p>Resolución, vigencia, radicación y planes de mejoramiento</p>
            </div>
            <app-status-badge [label]="accreditationPrograms.length + ' programas'" tone="blue" />
          </div>
          <div class="accreditation-list">
            @for (program of accreditationPrograms; track program.snies) {
              <article [class.linked]="program.snies === store.accreditationSnies()">
                <div class="accreditation-program-main">
                  <span class="record-code mono">SNIES {{ program.snies }}</span>
                  <h3>{{ program.name }}</h3>
                  <p>{{ program.level }} · {{ program.mode }}</p>
                </div>
                <div class="accreditation-status">
                  <app-status-badge [label]="program.status" />
                  <div>
                    <div class="progress"><i [style.width.%]="program.progress"></i></div>
                    <b class="mono">{{ program.progress }}%</b>
                  </div>
                </div>
                <dl>
                  <div><dt>Resolución</dt><dd>{{ program.resolution }}</dd></div>
                  <div><dt>Última resolución</dt><dd>{{ program.lastResolution }}</dd></div>
                  <div><dt>Vigencia</dt><dd>{{ program.term }}</dd></div>
                  <div><dt>Vencimiento</dt><dd>{{ program.expires }}</dd></div>
                  <div><dt>SACES-CNA</dt><dd>{{ program.saces }}</dd></div>
                  <div><dt>Mejoramiento</dt><dd>{{ program.improvement }}</dd></div>
                </dl>
              </article>
            }
          </div>
        </section>
      </div>
    } @else {
      <div class="control-dashboard">
        <div class="kpi-grid">
          <button type="button" class="kpi-card kpi-card-action" (click)="go('programas')">
            <div class="kpi-icon kpi-blue"><mat-icon>school</mat-icon></div>
            <div><strong class="mono">5</strong><span>Programas planificados</span><small>Periodos 2026-1 a 2029-1</small></div>
            <mat-icon>chevron_right</mat-icon>
          </button>
          <button type="button" class="kpi-card kpi-card-action" (click)="go('revision')">
            <div class="kpi-icon kpi-orange"><mat-icon>fact_check</mat-icon></div>
            <div><strong class="mono">2</strong><span>Etapas activas</span><small>Corte académico 2026-1</small></div>
            <mat-icon>chevron_right</mat-icon>
          </button>
          <button type="button" class="kpi-card kpi-card-action" (click)="go('documentos')">
            <div class="kpi-icon kpi-green"><mat-icon>task_alt</mat-icon></div>
            <div><strong class="mono">1</strong><span>Programa autoevaluado</span><small>Ciclo con cierre previsto</small></div>
            <mat-icon>chevron_right</mat-icon>
          </button>
          <button type="button" class="kpi-card kpi-card-action" (click)="go('expedientes')">
            <div class="kpi-icon kpi-red"><mat-icon>warning</mat-icon></div>
            <div><strong class="mono">3</strong><span>Sin autorregulación previa</span><small>Requieren línea base</small></div>
            <mat-icon>chevron_right</mat-icon>
          </button>
        </div>

        <section class="panel self-cycle-panel">
          <div class="panel-head">
            <div>
              <h2>Ciclo institucional de mejoramiento continuo</h2>
              <p>Etapas de Autoevaluación y Autorregulación definidas en el tablero guía</p>
            </div>
            <app-status-badge label="4 etapas" tone="blue" />
          </div>
          <div class="self-cycle">
            @for (step of selfCycleSteps; track step.num) {
              <article>
                <span class="mono">{{ step.num }}</span>
                <div>
                  <small>Etapa {{ step.num }}</small>
                  <h3>{{ step.title }}</h3>
                  <p>{{ step.desc }}</p>
                </div>
              </article>
            }
          </div>
        </section>

        <section class="panel self-programs-panel">
          <div class="panel-head">
            <div>
              <h2>Programación por programa académico</h2>
              <p>Próximo proceso, periodos de las cuatro etapas y último ciclo de autorregulación</p>
            </div>
            <app-status-badge label="2026–2029" tone="green" />
          </div>
          <div class="self-program-list">
            @for (program of selfEvaluationPrograms; track program.snies) {
              <article>
                <header>
                  <div>
                    <span class="record-code mono">SNIES {{ program.snies }}</span>
                    <h3>{{ program.name }}</h3>
                    <p>{{ program.process }}</p>
                  </div>
                  <div>
                    <small>Próximo proceso</small>
                    <strong class="mono">{{ program.next }}</strong>
                  </div>
                </header>
                <div class="self-stage-line">
                  @for (period of program.stages; track $index) {
                    <div [class.done]="$index < program.current" [class.current]="$index === program.current">
                      <i>{{ $index < program.current ? '✓' : $index + 1 }}</i>
                      <span>
                        <small>Etapa {{ $index + 1 }}</small>
                        <strong class="mono">{{ period }}</strong>
                      </span>
                    </div>
                  }
                </div>
                <footer>
                  <span>Última autorregulación</span>
                  <strong>{{ program.last }}</strong>
                </footer>
              </article>
            }
          </div>
        </section>
      </div>
    }

    <app-modal-dialog
      [open]="!!calendarOpen()"
      overlayClass="calendar-overlay"
      panelClass="academic-calendar-modal"
      eyebrow="Agenda académica 2026"
      [title]="activeCalendar()?.title ?? ''"
      [subtitle]="activeCalendar()?.subtitle ?? ''"
      (closed)="calendarOpen.set(null)"
    >
      @if (calendarOpen(); as calKey) {
        <div class="calendar-modal-body">
          <div class="calendar-months">
            <div class="flex justify-between items-center">
              <span class="text-[11px] font-bold uppercase text-slate-500">Periodo</span>
              <strong class="text-base font-black text-sky-900 mono">2026</strong>
            </div>
            <div class="calendar-month-grid">
              @for (m of calendarMonths; track m) {
                <button
                  type="button"
                  [class.active]="calendarMonth() === m"
                  (click)="calendarMonth.set(m)"
                >
                  <span>{{ m }}</span>
                  @if (countCalendarMonthEvents(calKey, m) > 0) {
                    <i>{{ countCalendarMonthEvents(calKey, m) }}</i>
                  }
                </button>
              }
            </div>
          </div>
          <div class="calendar-events">
            <div class="flex items-center justify-between pb-3 border-b border-slate-200 mb-2">
              <div>
                <span class="text-[11px] uppercase text-slate-500 font-bold">Agenda de {{ calendarMonth() }}</span>
                <strong class="block text-sm font-black text-slate-800">
                  {{ visibleCalendarEvents().length }} actividad(es) programada(s)
                </strong>
              </div>
            </div>
            @if (visibleCalendarEvents().length > 0) {
              <div class="calendar-event-list">
                @for (ev of visibleCalendarEvents(); track ev.title) {
                  <article>
                    <time>
                      <strong class="mono">{{ ev.day }}</strong>
                      <span>{{ ev.month }}</span>
                    </time>
                    <i [class]="ev.tone"></i>
                    <div>
                      <app-status-badge [label]="ev.category" [tone]="ev.tone" />
                      <h3 class="text-sm font-black text-slate-800 mt-1">{{ ev.title }}</h3>
                      <p class="text-xs text-slate-500">{{ ev.detail }}</p>
                    </div>
                  </article>
                }
              </div>
            } @else {
              <div class="py-12 text-center text-slate-500 text-xs">
                No hay actividades registradas para {{ calendarMonth() }} en esta agenda.
              </div>
            }
          </div>
        </div>
      }
      <div modal-footer class="modal-footer-bar">
        <span>Fechas alineadas con la planeación institucional SGDRC 2026.</span>
        <button type="button" class="primary-action" (click)="calendarOpen.set(null)">Cerrar calendario</button>
      </div>
    </app-modal-dialog>

    <app-modal-dialog
      [open]="expirationOpen() && !!selectedExpirationDoc()"
      overlayClass="deadline-overlay"
      panelClass="expiration-document-modal"
      eyebrow="Documento de renovación · PDF"
      [title]="selectedExpirationDoc()?.name ?? ''"
      [subtitle]="expirationDocSubtitle()"
      [showBack]="true"
      (back)="selectedExpirationDoc.set(null)"
      (closed)="closeExpirationModal()"
    >
      @if (selectedExpirationDoc(); as doc) {
        <div class="expiration-document-body">
          <section class="pdf-workspace">
            <div class="pdf-toolbar">
              <span class="flex items-center gap-2 text-xs font-bold text-slate-700">
                <mat-icon class="mat-ico text-sky-700">description</mat-icon>
                <strong class="mono">Documento_maestro_renovacion_v0.8.pdf</strong>
              </span>
              <div class="flex items-center gap-2 text-xs text-slate-500">
                <app-status-badge label="Versión 0.8" tone="orange" />
                <span>Página 1 de 24</span>
              </div>
            </div>
            <app-document-preview-card
              headerLabel="Documento maestro · Registro Calificado"
              eyebrow="ESCUELA SUPERIOR DE ADMINISTRACIÓN PÚBLICA"
              [title]="doc.name"
              subtitle="Solicitud de renovación del Registro Calificado"
              metaHeading="2. Información general"
              [metadata]="expirationDocMetadata()"
              sectionHeading="1. Presentación del programa"
              bodyText="El presente documento consolida las condiciones de calidad, evidencias académicas y soportes institucionales requeridos para el proceso de renovación ante el Ministerio de Educación Nacional."
              footerText="SGDRC · Documento controlado · Página 1"
            />
          </section>

          <aside class="document-comments">
            <div>
              <span class="eyebrow">Revisión colaborativa</span>
              <h3 class="text-base font-black text-slate-800 mt-1">Comentarios</h3>
              <p class="text-xs text-slate-500">Registra observaciones sobre esta versión del PDF.</p>
            </div>
            <textarea
              class="w-full min-h-[100px] p-2.5 border border-slate-300 rounded-md text-xs outline-none focus:border-sky-600"
              placeholder="Escribe un comentario para el responsable..."
              [value]="expirationCommentDraft()"
              (input)="onExpCommentInput($event)"
            ></textarea>
            <button
              type="button"
              class="primary-action w-full"
              [disabled]="!expirationCommentDraft().trim()"
              (click)="addExpirationComment()"
            >
              <mat-icon class="mat-ico">check</mat-icon> Guardar comentario
            </button>
            <div class="flex flex-col gap-2 pt-3 border-t border-slate-200">
              @for (c of expirationComments(); track $index) {
                <article class="p-2.5 rounded border border-slate-200 bg-slate-50 text-xs">
                  <strong class="text-slate-800 block">{{ store.currentUser().fullName }} · <span class="text-slate-400 font-normal">{{ c.time }}</span></strong>
                  <p class="text-slate-600 mt-1">{{ c.text }}</p>
                </article>
              }
              @if (expirationComments().length === 0) {
                <p class="text-xs text-slate-400 text-center py-4">Sin comentarios registrados aún.</p>
              }
            </div>
          </aside>
        </div>
      }
    </app-modal-dialog>

    <app-modal-dialog
      [open]="expirationOpen() && !selectedExpirationDoc()"
      overlayClass="deadline-overlay"
      panelClass="deadline-modal"
      eyebrow="Control de vigencias · 2026"
      title="Semáforo de vencimientos"
      subtitle="Detalle de registros calificados clasificados por nivel de atención."
      (closed)="closeExpirationModal()"
    >
      <div class="deadline-summary">
        @for (group of expirationAlerts; track group.status) {
          <article [class]="group.tone">
            <i></i>
            <div>
              <strong class="mono">{{ group.count }}</strong>
              <span>{{ group.status }}</span>
              <small>{{ group.description }}</small>
            </div>
          </article>
        }
      </div>
      <div class="deadline-groups">
        @for (group of expirationAlerts; track group.status) {
          <section>
            <header>
              <span>{{ group.status }}</span>
              <strong class="mono">{{ group.count }} programas</strong>
            </header>
            <div>
              @for (p of group.programs; track p.name + p.territory) {
                <article>
                  <div>
                    <strong class="block text-slate-800">{{ p.name }}</strong>
                    <span class="text-slate-500 text-[10.5px]">{{ p.territory }}</span>
                  </div>
                  <time class="text-right">
                    <small class="block text-[9px] text-slate-400 uppercase">Vence</small>
                    <strong class="block text-slate-700">{{ p.date }}</strong>
                    <span class="text-sky-700 font-bold mono">{{ p.days }} días</span>
                  </time>
                  <button type="button" class="deadline-document-button" (click)="selectedExpirationDoc.set(p)">
                    <mat-icon class="mat-ico">description</mat-icon> Ver PDF
                  </button>
                </article>
              }
            </div>
          </section>
        }
      </div>
      <div modal-footer class="modal-footer-bar">
        <span>Priorice los registros críticos y preventivos para iniciar su proceso de renovación.</span>
        <button type="button" class="primary-action" (click)="closeExpirationModal()">Cerrar detalle</button>
      </div>
    </app-modal-dialog>

    <app-modal-dialog
      [open]="!!selectedAccreditationKpi()"
      overlayClass="deadline-overlay"
      panelClass="accreditation-kpi-modal"
      eyebrow="Tablero de Acreditación · CNA"
      [title]="activeKpiContent()?.title ?? ''"
      [subtitle]="activeKpiContent()?.subtitle ?? ''"
      (closed)="selectedAccreditationKpi.set(null)"
    >
      @if (activeKpiContent(); as content) {
        <div class="p-5 flex flex-col gap-3 overflow-y-auto">
          @for (item of content.items; track item.name) {
            <article class="p-4 border border-slate-200 rounded-lg bg-slate-50 flex items-center justify-between gap-4">
              <div>
                <app-status-badge [label]="item.status" [tone]="content.tone" />
                <h3 class="text-sm font-black text-slate-800 mt-1.5">{{ item.name }}</h3>
                <p class="text-xs text-slate-500">{{ item.meta }}</p>
              </div>
              <div class="w-40">
                <div class="flex justify-between text-xs mb-1">
                  <span class="text-slate-500">Avance</span>
                  <strong class="text-sky-700 mono">{{ item.progress }}%</strong>
                </div>
                <div class="progress"><i [style.width.%]="item.progress"></i></div>
              </div>
            </article>
          }
        </div>
      }
      <div modal-footer class="modal-footer-bar">
        <span>{{ activeKpiContent()?.items?.length ?? 0 }} registro(s) asociado(s).</span>
        <button type="button" class="primary-action" (click)="selectedAccreditationKpi.set(null)">Cerrar detalle</button>
      </div>
    </app-modal-dialog>
  `,
})
/** Presenta los tableros de Registro Calificado, Acreditación y Autoevaluación. */
export class DashboardPage {
  readonly store = inject(SgdrcStore);

  readonly dashboardView = signal<DashboardView>(this.store.dashboardInitialView());
  readonly recordId = signal(REGISTRATION_RECORDS[0].id);
  readonly calendarOpen = signal<DashboardView | null>(null);
  readonly calendarMonth = signal('FEB');
  readonly expirationOpen = signal(false);
  readonly selectedExpirationDoc = signal<{ name: string; territory: string; date: string; days: number } | null>(null);
  readonly expirationCommentDraft = signal('');
  readonly expirationComments = signal<{ text: string; time: string }[]>([]);
  readonly selectedAccreditationKpi = signal<AccreditationKpiKey | null>(null);

  readonly registrationRecords = REGISTRATION_RECORDS;
  readonly qualityFactors = QUALITY_FACTORS;
  readonly accreditationPrograms = ACCREDITATION_PROGRAMS;
  readonly selfEvaluationPrograms = SELF_EVALUATION_PROGRAMS;
  readonly calendars = DASHBOARD_CALENDARS;
  readonly calendarMonths = CALENDAR_MONTHS;
  readonly expirationAlerts = EXPIRATION_ALERTS;
  readonly accreditationKpiContent = ACCREDITATION_KPI_CONTENT;

  readonly flowStages = ['Elaboración', 'Revisión territorial', 'Aval técnico', 'Archivo Central', 'SACES'];
  readonly cnaStages = ['Condiciones iniciales', 'Autoevaluación', 'Radicación SACES-CNA', 'Evaluación externa', 'Resolución', 'Plan de mejoramiento'];
  readonly selfCycleSteps = [
    { num: '1', title: 'Alistamiento', desc: 'Definición del equipo, alcance y fuentes' },
    { num: '2', title: 'Autoevaluación', desc: 'Recolección, análisis y valoración' },
    { num: '3', title: 'Autorregulación', desc: 'Formulación del plan de mejoramiento' },
    { num: '4', title: 'Seguimiento', desc: 'Ejecución, evidencias y cierre del ciclo' },
  ];
  readonly territoryBars = [
    { name: 'Central', value: 91 },
    { name: 'Antioquia', value: 78 },
    { name: 'Tolima', value: 84 },
    { name: 'Santander', value: 69 },
    { name: 'Valle', value: 62 },
    { name: 'Meta', value: 56 },
  ];

  readonly headerTitle = computed(() => {
    switch (this.dashboardView()) {
      case 'registro':
        return 'Tablero de Registro Calificado';
      case 'acreditacion':
        return 'Tablero de Acreditación';
      case 'autoevaluacion':
        return 'Tablero de Autoevaluación y Autorregulación';
    }
  });

  readonly headerDescription = computed(() => {
    switch (this.dashboardView()) {
      case 'registro':
        return 'Seguimiento del documento maestro, revisiones, cargue y proceso ante el MEN.';
      case 'acreditacion':
        return 'Vigencias, resoluciones, SACES-CNA y planes de mejoramiento de programas acreditables.';
      case 'autoevaluacion':
        return 'Planeación de etapas, periodos académicos y ciclos de mejoramiento continuo.';
    }
  });

  readonly multiplier = computed(() => (this.store.dashboardRegion() === 'Todas las territoriales' ? 1 : 0.62));

  readonly activeExpedientesKpi = computed(
    () =>
      this.store.dashboardMetrics()?.activeExpedientesCount ??
      this.store.expedientes().filter((e) => e.status !== 'Cerrado FUID').length,
  );

  readonly totalProgramsKpi = computed(
    () => this.store.dashboardMetrics()?.totalProgramsCount ?? this.store.programs().length,
  );

  readonly docsInReviewCount = computed(
    () =>
      this.store.dashboardMetrics()?.docsInReviewCount ??
      this.store.documents().filter((d) => d.status === 'En revisión').length,
  );

  readonly docProgressPct = computed(
    () => this.store.dashboardMetrics()?.averageProgressPct ?? Math.round(89 * this.multiplier()),
  );

  readonly activeCalendar = computed(() => {
    const key = this.calendarOpen();
    return key ? this.calendars[key] : null;
  });

  readonly activeKpiContent = computed(() => {
    const key = this.selectedAccreditationKpi();
    return key ? this.accreditationKpiContent[key] : null;
  });

  readonly expirationDocSubtitle = computed(() => {
    const doc = this.selectedExpirationDoc();
    return doc ? `${doc.territory} · Vencimiento ${doc.date} · ${doc.days} días restantes` : '';
  });

  readonly expirationDocMetadata = computed<PreviewMetaRow[]>(() => {
    const doc = this.selectedExpirationDoc();
    if (!doc) return [];
    return [
      { label: 'Territorial', value: doc.territory },
      { label: 'Modalidad', value: 'Presencial y a distancia' },
      { label: 'Vigencia actual', value: `Hasta ${doc.date}` },
      { label: 'Estado documental', value: 'En revisión técnica' },
    ];
  });

  readonly selectedRecord = computed(
    () => this.registrationRecords.find((r) => r.id === this.recordId()) ?? this.registrationRecords[0],
  );

  readonly weightedProgress = computed(() => {
    const rec = this.selectedRecord();
    return Math.round(
      this.qualityFactors.reduce((acc, f, idx) => acc + f.weight * rec.progress[idx], 0) / 100,
    );
  });

  readonly optimalFactorsCount = computed(
    () => this.selectedRecord().progress.filter((v) => v >= 85).length,
  );

  readonly linkedAccreditationProgram = computed(() => {
    const snies = this.store.accreditationSnies();
    return snies ? this.accreditationPrograms.find((p) => p.snies === snies) : undefined;
  });

  readonly visibleCalendarEvents = computed(() => {
    const key = this.calendarOpen();
    if (!key) return [];
    const month = this.calendarMonth();
    return this.calendars[key].events.filter((e) => e.month === month);
  });

  /** Calcula la contribución en puntos de un factor según su peso y avance. */
  factorContribution(weight: number, pct: number): string {
    return ((weight * pct) / 100).toFixed(1);
  }

  /**
   * Cuenta los eventos programados para una vista académica en un mes.
   * @param view Vista del tablero que aporta el calendario.
   * @param month Código del mes que se desea consultar.
   * @returns Número de actividades en ese mes.
   */
  countCalendarMonthEvents(view: DashboardView, month: string): number {
    return this.calendars[view].events.filter((e) => e.month === month).length;
  }

  /** Cambia la vista activa del tablero y cierra cualquier calendario abierto. */
  changeView(view: DashboardView): void {
    this.dashboardView.set(view);
    this.calendarOpen.set(null);
  }

  /** Abre el calendario de la vista indicada, seleccionando su primer mes con eventos. */
  openCalendar(view: DashboardView): void {
    this.dashboardView.set(view);
    this.calendarMonth.set(this.calendars[view].events[0].month);
    this.calendarOpen.set(view);
  }

  /** Navega a un módulo de la aplicación desde una tarjeta del tablero. */
  go(page: PageId): void {
    this.store.navigate(page);
  }

  /** Actualiza las métricas del tablero al cambiar la territorial seleccionada. */
  onRegionChange(event: Event): void {
    const select = event.target as HTMLSelectElement;
    void this.store.refreshDashboardMetrics(select.value);
  }

  /** Actualiza el programa SNIES cuyos factores se muestran en el tablero. */
  onRecordChange(event: Event): void {
    const select = event.target as HTMLSelectElement;
    this.recordId.set(select.value);
  }

  /** Conserva el texto que se está escribiendo como observación de vencimiento. */
  onExpCommentInput(event: Event): void {
    const textarea = event.target as HTMLTextAreaElement;
    this.expirationCommentDraft.set(textarea.value);
  }

  /** Agrega una observación no vacía al historial local del documento de vencimiento. */
  addExpirationComment(): void {
    const text = this.expirationCommentDraft().trim();
    if (!text) return;
    this.expirationComments.update((list) => [{ text, time: 'Ahora' }, ...list]);
    this.expirationCommentDraft.set('');
  }

  /** Cierra el detalle de vencimientos y limpia el documento seleccionado. */
  closeExpirationModal(): void {
    this.expirationOpen.set(false);
    this.selectedExpirationDoc.set(null);
  }
}
