import { Component, input, output } from '@angular/core';
import { IconComponent } from './icon';

@Component({
  selector: 'app-modal',
  imports: [IconComponent],
  template: `
    <div class="fond" (click)="fermer.emit()">
      <div class="fenetre" [class.large]="large()" role="dialog" aria-modal="true" (click)="$event.stopPropagation()">
        <header>
          <h3>{{ titre() }}</h3>
          <button type="button" class="btn-icone" aria-label="Fermer" (click)="fermer.emit()">
            <app-icon nom="fermer" />
          </button>
        </header>
        <div class="corps"><ng-content /></div>
        <footer><ng-content select="[pied]" /></footer>
      </div>
    </div>
  `,
  styles: `
    .fond { position: fixed; inset: 0; background: rgba(15, 23, 42, 0.55); z-index: 900; display: flex;
      align-items: center; justify-content: center; padding: 20px; animation: apparition 0.15s ease; }
    .fenetre { background: #fff; border-radius: 14px; width: 100%; max-width: 560px; max-height: 92vh;
      display: flex; flex-direction: column; box-shadow: 0 20px 50px rgba(0,0,0,0.25); }
    .fenetre.large { max-width: 760px; }
    header { display: flex; justify-content: space-between; align-items: center; padding: 16px 20px;
      border-bottom: 1px solid var(--gris); }
    .corps { padding: 20px; overflow-y: auto; }
    footer { display: flex; justify-content: flex-end; gap: 10px; padding: 14px 20px; border-top: 1px solid var(--gris); }
    footer:empty { display: none; }
    @keyframes apparition { from { opacity: 0; } to { opacity: 1; } }
  `,
})
export class ModalComponent {
  readonly titre = input.required<string>();
  readonly large = input(false);
  readonly fermer = output<void>();
}
