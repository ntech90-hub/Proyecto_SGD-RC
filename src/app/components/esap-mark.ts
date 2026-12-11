import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { BRAND_ASSETS } from '../data/brand-assets';

@Component({
  selector: 'app-esap-mark',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="brand" [class.brand-compact]="compact()" aria-label="ESAP">
      <img
        class="brand-mark object-contain"
        [src]="isotipoSrc()"
        alt=""
        aria-hidden="true"
        width="67"
        height="54"
      />
      @if (!compact()) {
        <div class="brand-copy">
          <strong>ESCUELA SUPERIOR<br />DE ADMINISTRACIÓN<br />PÚBLICA</strong>
          <span>Vigilada MinEducación</span>
        </div>
      }
    </div>
  `,
})
export class EsapMark {
  readonly compact = input(false);
  readonly inverted = input(false);

  readonly isotipoSrc = computed(() =>
    this.inverted() ? BRAND_ASSETS.isotipoWhite : BRAND_ASSETS.isotipoColor,
  );
}
