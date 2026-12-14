import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { EsapMark } from './esap-mark';

export interface PreviewMetaRow {
  label: string;
  value: string;
  mono?: boolean;
}

@Component({
  selector: 'app-document-preview-card',
  imports: [EsapMark],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <article class="pdf-page">
      <div class="pdf-page-brand">
        <app-esap-mark [compact]="true" />
        <span>{{ headerLabel() }}</span>
      </div>
      @if (eyebrow()) {
        <small>{{ eyebrow() }}</small>
      }
      <h3>{{ title() }}</h3>
      @if (subtitle()) {
        <p class="pdf-subtitle">{{ subtitle() }}</p>
      }
      <div class="pdf-rule"></div>

      @if (metadata().length > 0) {
        <h4>{{ metaHeading() }}</h4>
        <dl>
          @for (row of metadata(); track row.label) {
            <div>
              <dt>{{ row.label }}</dt>
              <dd [class]="row.mono ? 'mono text-[10px]' : ''">{{ row.value }}</dd>
            </div>
          }
        </dl>
      }

      @if (bodyText()) {
        <h4>{{ sectionHeading() }}</h4>
        <p>{{ bodyText() }}</p>
      }

      <footer>{{ footerText() }}</footer>
    </article>
  `,
})
/** Presenta una vista imprimible del documento con metadatos y extracto opcionales. */
export class DocumentPreviewCard {
  readonly headerLabel = input('');
  readonly eyebrow = input('');
  readonly title = input.required<string>();
  readonly subtitle = input('');
  readonly metaHeading = input('Metadatos de Custodia e Integridad');
  readonly metadata = input<PreviewMetaRow[]>([]);
  readonly sectionHeading = input('Extracto del contenido institucional');
  readonly bodyText = input('');
  readonly footerText = input('SGDRC — ESAP · Documento controlado bajo Tabla de Retención Serie 10');
}
