import { Injectable, signal } from '@angular/core';

export interface Notification {
  id: number;
  type: 'succes' | 'erreur' | 'info';
  message: string;
}

@Injectable({ providedIn: 'root' })
export class NotificationService {
  readonly notifications = signal<Notification[]>([]);
  private compteur = 0;

  succes(message: string): void {
    this.ajouter('succes', message);
  }
  erreur(message: string): void {
    this.ajouter('erreur', message, 7000);
  }
  info(message: string): void {
    this.ajouter('info', message);
  }
  fermer(id: number): void {
    this.notifications.update((l) => l.filter((n) => n.id !== id));
  }

  private ajouter(type: Notification['type'], message: string, duree = 4500): void {
    const id = ++this.compteur;
    this.notifications.update((l) => [...l, { id, type, message }]);
    setTimeout(() => this.fermer(id), duree);
  }
}
