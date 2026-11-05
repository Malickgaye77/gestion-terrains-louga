import { Component, inject } from '@angular/core';
import { ConfirmService } from '../../core/services/confirm.service';
import { NotificationService } from '../../core/services/notification.service';
import { ModalComponent } from './modal';

/** Notifications (toasts) et boîte de confirmation globales, placées une seule fois dans App. */
@Component({
  selector: 'app-feedback',
  imports: [ModalComponent],
  template: `
    <div class="toasts" aria-live="polite">
      @for (n of notif.notifications(); track n.id) {
        <div class="toast" [class]="'toast-' + n.type" (click)="notif.fermer(n.id)">{{ n.message }}</div>
      }
    </div>
    @if (confirm.demande(); as d) {
      <app-modal [titre]="d.titre" (fermer)="confirm.repondre(false)">
        <p style="margin:0">{{ d.message }}</p>
        <div pied style="display:contents">
          <button type="button" class="btn btn-secondaire" (click)="confirm.repondre(false)">Annuler</button>
          <button type="button" class="btn" [class.btn-danger]="d.danger" [class.btn-primaire]="!d.danger" (click)="confirm.repondre(true)">{{ d.libelleConfirmer }}</button>
        </div>
      </app-modal>
    }
  `,
  styles: `
    .toasts { position: fixed; top: 18px; right: 18px; z-index: 1000; display: flex; flex-direction: column; gap: 10px; max-width: 380px; }
    .toast { padding: 12px 16px; border-radius: 10px; color: #fff; font-weight: 500; box-shadow: 0 8px 24px rgba(0,0,0,0.2); cursor: pointer; animation: glisse 0.2s ease; }
    .toast-succes { background: var(--vert); }
    .toast-erreur { background: var(--rouge); }
    .toast-info { background: var(--primaire); }
    @keyframes glisse { from { opacity: 0; transform: translateX(20px); } to { opacity: 1; transform: none; } }
  `,
})
export class FeedbackComponent {
  protected readonly notif = inject(NotificationService);
  protected readonly confirm = inject(ConfirmService);
}
