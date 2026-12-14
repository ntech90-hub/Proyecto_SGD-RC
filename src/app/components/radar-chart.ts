import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-radar-chart',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg class="radar-chart" viewBox="0 0 290 290" role="img" aria-label="Diagrama radar de avance por factores">
      @for (poly of ringPolygons(); track $index) {
        <polygon class="radar-ring" [attr.points]="poly" />
      }
      @for (axis of axesCoords(); track $index) {
        <line class="radar-axis" x1="145" y1="145" [attr.x2]="axis.x" [attr.y2]="axis.y" />
      }
      <polygon class="radar-area" [attr.points]="dataPolygon()" />
      @for (pt of pointCoords(); track $index) {
        <g>
          <circle class="radar-point" [attr.cx]="pt.x" [attr.cy]="pt.y" r="3.5" />
          <text class="radar-label" [attr.x]="pt.lx" [attr.y]="pt.ly">F{{ $index + 1 }}</text>
        </g>
      }
    </svg>
  `,
})
/** Dibuja un gráfico radar SVG con los valores porcentuales de los factores de calidad. */
export class RadarChart {
  readonly values = input.required<number[]>();

  private readonly center = 145;
  private readonly radius = 103;

  /** Convierte un eje y escala radial en coordenadas SVG alrededor del centro del gráfico. */
  private point(index: number, axes: number, scale: number): [number, number] {
    const angle = (Math.PI * 2 * index) / axes - Math.PI / 2;
    return [
      this.center + Math.cos(angle) * this.radius * scale,
      this.center + Math.sin(angle) * this.radius * scale,
    ];
  }

  readonly ringPolygons = computed(() => {
    const axes = this.values().length || 9;
    return [0.25, 0.5, 0.75, 1].map((scale) =>
      Array.from({ length: axes }, (_, idx) => this.point(idx, axes, scale).join(',')).join(' '),
    );
  });

  readonly axesCoords = computed(() => {
    const vals = this.values();
    return vals.map((_, idx) => {
      const [x, y] = this.point(idx, vals.length, 1);
      return { x, y };
    });
  });

  readonly dataPolygon = computed(() => {
    const vals = this.values();
    return vals.map((v, idx) => this.point(idx, vals.length, v / 100).join(',')).join(' ');
  });

  readonly pointCoords = computed(() => {
    const vals = this.values();
    return vals.map((v, idx) => {
      const [x, y] = this.point(idx, vals.length, v / 100);
      const [lx, ly] = this.point(idx, vals.length, 1.16);
      return { x, y, lx, ly };
    });
  });
}
