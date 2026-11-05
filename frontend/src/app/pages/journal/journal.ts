import { DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { messageErreur } from '../../core/services/api.util';
import { JournalService } from '../../core/services/journal.service';
import { UtilisateurService } from '../../core/services/utilisateur.service';
import { BadgeComponent } from '../../shared/components/badge';
import { IconComponent } from '../../shared/components/icon';
import { PaginationComponent } from '../../shared/components/pagination';
import { JournalActivite, Utilisateur } from '../../shared/models/models';
import { contient } from '../../shared/utils';

const TAILLE_PAGE = 15;

@Component({
  selector: 'app-journal',
  imports: [DatePipe, BadgeComponent, IconComponent, PaginationComponent],
  template: `
    <div class="page-entete">
      <div>
        <h2>Journal d'activité</h2>
        <p>Traçabilité des opérations effectuées sur la plateforme (lecture seule).</p>
      </div>
    </div>

    <div class="carte">
      <div class="outils">
        <input class="recherche" type="search" placeholder="Rechercher une action ou une description…"
          [value]="recherche()" (input)="recherche.set($any($event.target).value); page.set(1)" />
        <select [value]="filtreUtilisateur()" (change)="changerUtilisateur($any($event.target).value)" aria-label="Filtrer par utilisateur">
          <option value="">Tous les utilisateurs</option>
          @for (u of utilisateurs(); track u.idUtilisateur) {
            <option [value]="u.idUtilisateur">{{ u.prenom }} {{ u.nom }}</option>
          }
        </select>
        <button type="button" class="btn btn-secondaire" (click)="charger()" title="Actualiser"><app-icon nom="actualiser" /></button>
      </div>

      @if (chargement()) {
        <div class="etat-chargement"><span class="spinner"></span> Chargement du journal…</div>
      } @else if (erreur()) {
        <div class="etat-erreur">{{ erreur() }}</div>
      } @else if (filtres().length === 0) {
        <div class="etat-vide">{{ liste().length === 0 ? "Aucune activité enregistrée pour le moment." : "Aucune activité ne correspond à votre recherche." }}</div>
      } @else {
        <div class="table-conteneur">
          <table class="table">
            <thead><tr><th>Date et heure</th><th>Action</th><th>Description</th><th>Utilisateur</th></tr></thead>
            <tbody>
              @for (j of pageCourante(); track j.idJournal) {
                <tr>
                  <td style="white-space:nowrap">{{ j.dateHeure | date: 'dd/MM/yyyy HH:mm:ss' }}</td>
                  <td><app-badge [valeur]="j.action" [libelle]="j.action" couleur="bleu" /></td>
                  <td>{{ j.description || '—' }}</td>
                  <td>{{ j.prenomUtilisateur }} {{ j.nomUtilisateur }}</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
        <app-pagination [total]="filtres().length" [taille]="taille" [(page)]="page" />
      }
    </div>
  `,
})
export class JournalComponent implements OnInit {
  private readonly service = inject(JournalService);
  private readonly utilisateurService = inject(UtilisateurService);

  protected readonly taille = TAILLE_PAGE;
  protected readonly liste = signal<JournalActivite[]>([]);
  protected readonly utilisateurs = signal<Utilisateur[]>([]);
  protected readonly chargement = signal(true);
  protected readonly erreur = signal<string | null>(null);
  protected readonly recherche = signal('');
  protected readonly filtreUtilisateur = signal('');
  protected readonly page = signal(1);

  protected readonly filtres = computed(() =>
    [...this.liste()]
      .filter((j) => contient(this.recherche(), j.action, j.description))
      .sort((a, b) => b.dateHeure.localeCompare(a.dateHeure)),
  );
  protected readonly pageCourante = computed(() => {
    const debut = (this.page() - 1) * TAILLE_PAGE;
    return this.filtres().slice(debut, debut + TAILLE_PAGE);
  });

  ngOnInit(): void {
    this.utilisateurService.lister().subscribe({ next: (u) => this.utilisateurs.set(u), error: () => this.utilisateurs.set([]) });
    this.charger();
  }

  protected changerUtilisateur(valeur: string): void {
    this.filtreUtilisateur.set(valeur);
    this.page.set(1);
    this.charger();
  }

  protected charger(): void {
    this.chargement.set(true);
    this.erreur.set(null);
    const id = this.filtreUtilisateur();
    (id ? this.service.listerParUtilisateur(Number(id)) : this.service.lister()).subscribe({
      next: (l) => { this.liste.set(l); this.chargement.set(false); },
      error: (e) => { this.erreur.set(messageErreur(e)); this.chargement.set(false); },
    });
  }
}
