import { Injectable, signal } from '@angular/core';

export interface DemandeConfirmation {
  titre: string;
  message: string;
  libelleConfirmer: string;
  danger: boolean;
  resolve: (ok: boolean) => void;
}

@Injectable({ providedIn: 'root' })
export class ConfirmService {
  readonly demande = signal<DemandeConfirmation | null>(null);

  confirmer(titre: string, message: string, libelleConfirmer = 'Confirmer', danger = false): Promise<boolean> {
    return new Promise((resolve) => {
      this.demande.set({ titre, message, libelleConfirmer, danger, resolve });
    });
  }

  repondre(ok: boolean): void {
    const d = this.demande();
    this.demande.set(null);
    d?.resolve(ok);
  }
}
