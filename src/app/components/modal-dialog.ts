import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-modal-dialog',
  imports: [MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (open()) {
      <div [class]="overlayClass()" role="presentation" (click)="closed.emit()">
        <section
          [class]="panelClass()"
          role="dialog"
          aria-modal="true"
          (click)="$event.stopPropagation()"
          (keydown.escape)="closed.emit()"
        >
          <div class="modal-header-blue">
            @if (showBack()) {
              <button type="button" class="secondary-action" (click)="back.emit()">
                <mat-icon class="mat-ico">arrow_back</mat-icon> Volver
              </button>
            }
            <div class="flex-1">
              @if (eyebrow()) {
                <span class="eyebrow">{{ eyebrow() }}</span>
              }
              <h2>{{ title() }}</h2>
              @if (subtitle()) {
                <p [class.mono]="monoSubtitle()">{{ subtitle() }}</p>
              }
            </div>
            <button class="modal-close-btn" type="button" aria-label="Cerrar ventana" (click)="closed.emit()">
              <mat-icon class="mat-ico">close</mat-icon>
            </button>
          </div>
          <ng-content />
          <ng-content select="[modal-footer]" />
        </section>
      </div>
    }
  `,
})
/** Diálogo reutilizable con cierre por fondo, Escape, botón y acción de retroceso opcional. */
export class ModalDialog {
  readonly open = input.required<boolean>();
  readonly eyebrow = input('');
  readonly title = input.required<string>();
  readonly subtitle = input('');
  readonly monoSubtitle = input(false);
  readonly panelClass = input('generic-modal');
  readonly overlayClass = input('deadline-overlay');
  readonly showBack = input(false);

  readonly closed = output<void>();
  readonly back = output<void>();
}
