import { Component, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { ROLE_ADMINISTRATEUR, ROLE_AGENT_COMMUNAL, ROLE_RESPONSABLE } from '../../core/config/api.config';
import { AuthService } from '../../core/services/auth.service';
import { IconComponent } from '../../shared/components/icon';

interface LienMenu {
  chemin: string;
  libelle: string;
  icone: string;
  /** Rôles autorisés à voir ce lien ; absent = tous les rôles. */
  roles?: string[];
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

  private readonly tousLesLiens: LienMenu[] = [
    { chemin: '/tableau-de-bord', libelle: 'Tableau de bord', icone: 'tableau' },
    { chemin: '/terrains', libelle: 'Terrains', icone: 'terrain', roles: [ROLE_AGENT_COMMUNAL] },
    { chemin: '/carte', libelle: 'Carte', icone: 'carte', roles: [ROLE_AGENT_COMMUNAL] },
    { chemin: '/proprietaires', libelle: 'Propriétaires', icone: 'proprietaire', roles: [ROLE_AGENT_COMMUNAL] },
    { chemin: '/transactions', libelle: 'Transactions', icone: 'transaction', roles: [ROLE_AGENT_COMMUNAL, ROLE_RESPONSABLE] },
    { chemin: '/documents', libelle: 'Documents', icone: 'document', roles: [ROLE_AGENT_COMMUNAL] },
    { chemin: '/utilisateurs', libelle: 'Utilisateurs', icone: 'utilisateur', roles: [ROLE_ADMINISTRATEUR] },
    { chemin: '/roles', libelle: 'Rôles', icone: 'role', roles: [ROLE_ADMINISTRATEUR] },
    { chemin: '/journal', libelle: "Journal d'activité", icone: 'journal', roles: [ROLE_ADMINISTRATEUR] },
  ];

  /** Liens du menu visibles pour le rôle de l'utilisateur connecté (lu par le gabarit sous le nom « liens »). */
  protected get liens(): LienMenu[] {
    return this.tousLesLiens.filter((l) => !l.roles || this.auth.aRole(...l.roles));
  }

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
