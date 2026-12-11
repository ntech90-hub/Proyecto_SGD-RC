import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

export type BadgeTone = 'green' | 'blue' | 'orange' | 'red' | 'gray';

@Component({
  selector: 'app-status-badge',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span class="badge" [class]="toneClass()">{{ label() }}</span>
  `,
})
export class StatusBadge {
  readonly label = input.required<string>();
  readonly tone = input<BadgeTone | 'auto'>('auto');

  readonly toneClass = computed(() => {
    const explicit = this.tone();
    if (explicit !== 'auto') return `badge-${explicit}`;

    const val = this.label().toLowerCase();
    if (val.includes('aprob') || val.includes('archiv') || val.includes('vigente') || val.includes('tiempo') || val.includes('cerrado')) {
      return 'badge-green';
    }
    if (val.includes('revisión') || val.includes('revision') || val.includes('pendiente') || val.includes('men')) {
      return 'badge-blue';
    }
    if (val.includes('devuel') || val.includes('radicar') || val.includes('media') || val.includes('prevent') || val.includes('desarroll')) {
      return 'badge-orange';
    }
    if (val.includes('alta') || val.includes('vencid') || val.includes('crít') || val.includes('crit')) {
      return 'badge-red';
    }
    return 'badge-gray';
  });
}
