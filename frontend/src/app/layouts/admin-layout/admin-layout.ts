import { Component, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { AuthService } from '../../core/services/auth.service';
import { IconComponent } from '../../shared/components/icon';

interface LienMenu {
  chemin: string;
  libelle: string;
  icone: string;
}

@Component({
  selector: 'app-admin-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, IconComponent],
  templateUrl: './admin-layout.html',
  styleUrl: './admin-layout.css',
})
export class AdminLayoutComponent {
  protected readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly menuOuvert = signal(false);
  protected readonly titre = signal(this.titreCourant());

  protected readonly liens: LienMenu[] = [
    { chemin: '/tableau-de-bord', libelle: 'Tableau de bord', icone: 'tableau' },
    { chemin: '/terrains', libelle: 'Terrains', icone: 'terrain' },
    { chemin: '/proprietaires', libelle: 'Propriétaires', icone: 'proprietaire' },
    { chemin: '/transactions', libelle: 'Transactions', icone: 'transaction' },
    { chemin: '/documents', libelle: 'Documents', icone: 'document' },
    { chemin: '/utilisateurs', libelle: 'Utilisateurs', icone: 'utilisateur' },
    { chemin: '/roles', libelle: 'Rôles', icone: 'role' },
    { chemin: '/journal', libelle: "Journal d'activité", icone: 'journal' },
  ];

  constructor() {
    this.router.events.pipe(filter((e) => e instanceof NavigationEnd)).subscribe(() => {
      this.titre.set(this.titreCourant());
      this.menuOuvert.set(false);
    });
  }

  protected initiales(): string {
    const u = this.auth.utilisateur();
    return u ? ((u.prenom?.[0] ?? '') + (u.nom?.[0] ?? '')).toUpperCase() : '';
  }

  private titreCourant(): string {
    let route = this.router.routerState.snapshot.root;
    while (route.firstChild) {
      route = route.firstChild;
    }
    return (route.data['titre'] as string | undefined) ?? 'Terrains de Louga';
  }
}
