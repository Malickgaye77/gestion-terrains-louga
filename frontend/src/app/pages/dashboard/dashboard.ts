import { DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { catchError, forkJoin, of } from 'rxjs';
import { DocumentService } from '../../core/services/document.service';
import { JournalService } from '../../core/services/journal.service';
import { ProprietaireService } from '../../core/services/proprietaire.service';
import { TerrainService } from '../../core/services/terrain.service';
import { TransactionService } from '../../core/services/transaction.service';
import { UtilisateurService } from '../../core/services/utilisateur.service';
import { AuthService } from '../../core/services/auth.service';
import { BadgeComponent } from '../../shared/components/badge';
import { IconComponent } from '../../shared/components/icon';
import {
  Document, JournalActivite, Proprietaire, TYPES_TERRAIN, Terrain, Transaction, Utilisateur,
} from '../../shared/models/models';

interface Carte {
  libelle: string;
  valeur: number | null;
  icone: string;
  lien: string;
  couleur: string;
}

/** `null` = API indisponible (jamais de valeur inventée). */
const ou = <T>(o: import('rxjs').Observable<T[]>) => o.pipe(catchError(() => of(null as T[] | null)));

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink, DatePipe, BadgeComponent, IconComponent],
  template: `
    <div class="page-entete">
      <div>
        <h2>Bonjour {{ auth.utilisateur()?.prenom }} 👋</h2>
        <p>Vue d'ensemble de la plateforme de gestion et de sécurisation des terrains de Louga.</p>
      </div>
      <button type="button" class="btn btn-secondaire" (click)="charger()" [disabled]="chargement()">
        <app-icon nom="actualiser" /> Actualiser
      </button>
    </div>

    @if (indisponibles().length > 0) {
      <div class="alerte alerte-erreur" style="margin-bottom:16px">
        Données indisponibles pour : {{ indisponibles().join(', ') }}. Vérifiez que le backend est démarré
        et que vous disposez des droits nécessaires.
      </div>
    }

    <div class="stats">
      @for (c of cartes(); track c.libelle) {
        <a class="carte stat" [routerLink]="c.lien">
          <span class="pastille" [class]="'c-' + c.couleur"><app-icon [nom]="c.icone" [taille]="22" /></span>
          <div>
            <div class="valeur">
              @if (chargement()) { <span class="spinner"></span> }
              @else if (c.valeur === null) { <span title="Donnée indisponible">Indisponible</span> }
              @else { {{ c.valeur }} }
            </div>
            <div class="libelle">{{ c.libelle }}</div>
          </div>
        </a>
      }
    </div>

    <div class="colonnes">
      <section class="carte">
        <div class="carte-corps">
          <h3>Terrains par type</h3>
          @if (chargement()) {
            <div class="etat-chargement"><span class="spinner"></span></div>
          } @else if (!terrains()) {
            <div class="etat-erreur">Données indisponibles</div>
          } @else if (terrains()!.length === 0) {
            <div class="etat-vide">Aucun terrain enregistré.</div>
          } @else {
            <div class="repartition">
              @for (r of repartition(); track r.type) {
                <div class="ligne">
                  <span class="nom">{{ r.libelle }}</span>
                  <div class="barre"><div [style.width.%]="r.pourcentage"></div></div>
                  <span class="nb">{{ r.nombre }}</span>
                </div>
              }
            </div>
          }
        </div>
      </section>

      <section class="carte">
        <div class="carte-corps">
          <div class="titre-section">
            <h3>Dernières activités</h3>
            <a routerLink="/journal">Tout voir</a>
          </div>
          @if (chargement()) {
            <div class="etat-chargement"><span class="spinner"></span></div>
          } @else if (!journal()) {
            <div class="etat-erreur">Données indisponibles</div>
          } @else if (activites().length === 0) {
            <div class="etat-vide">Aucune activité enregistrée.</div>
          } @else {
            <ul class="activites">
              @for (a of activites(); track a.idJournal) {
                <li>
                  <div>
                    <app-badge [valeur]="a.action" [libelle]="a.action" couleur="bleu" />
                    <span class="desc">{{ a.description }}</span>
                  </div>
                  <small>{{ a.dateHeure | date: 'dd/MM/yyyy HH:mm' }} · {{ a.prenomUtilisateur }} {{ a.nomUtilisateur }}</small>
                </li>
              }
            </ul>
          }
        </div>
      </section>
    </div>
  `,
  styles: `
    .stats { display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: 16px; margin-bottom: 20px; }
    .stat { display: flex; align-items: center; gap: 14px; padding: 18px; color: inherit; transition: transform 0.15s, box-shadow 0.15s; }
    .stat:hover { transform: translateY(-2px); }
    .pastille { width: 48px; height: 48px; border-radius: 12px; display: flex; align-items: center; justify-content: center; }
    .c-bleu { background: var(--bleu-fond); color: var(--primaire); }
    .c-vert { background: var(--vert-fond); color: var(--vert); }
    .c-orange { background: var(--orange-fond); color: var(--orange); }
    .c-nuit { background: #dbe4f3; color: var(--nuit); }
    .valeur { font-size: 26px; font-weight: 700; color: var(--nuit); line-height: 1.1; }
    .valeur span[title] { font-size: 14px; color: var(--rouge); font-weight: 600; }
    .libelle { color: var(--gris-texte); margin-top: 3px; }
    .colonnes { display: grid; grid-template-columns: 1fr 1.4fr; gap: 16px; }
    .titre-section { display: flex; justify-content: space-between; align-items: center; }
    h3 { margin-bottom: 14px; }
    .repartition { display: flex; flex-direction: column; gap: 14px; }
    .ligne { display: grid; grid-template-columns: 100px 1fr 34px; gap: 12px; align-items: center; }
    .barre { background: var(--gris); border-radius: 99px; height: 10px; overflow: hidden; }
    .barre div { background: var(--primaire); height: 100%; border-radius: 99px; }
    .nb { text-align: right; font-weight: 700; color: var(--nuit); }
    .activites { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; }
    .activites li { padding: 11px 0; border-bottom: 1px solid #eef1f6; display: flex; flex-direction: column; gap: 4px; }
    .activites li:last-child { border-bottom: 0; }
    .desc { margin-left: 8px; }
    small { color: var(--gris-texte); }
    @media (max-width: 992px) { .colonnes { grid-template-columns: 1fr; } }
  `,
})
export class DashboardComponent implements OnInit {
  protected readonly auth = inject(AuthService);
  private readonly terrainService = inject(TerrainService);
  private readonly proprietaireService = inject(ProprietaireService);
  private readonly utilisateurService = inject(UtilisateurService);
  private readonly transactionService = inject(TransactionService);
  private readonly documentService = inject(DocumentService);
  private readonly journalService = inject(JournalService);

  protected readonly chargement = signal(true);
  protected readonly terrains = signal<Terrain[] | null>(null);
  private readonly proprietaires = signal<Proprietaire[] | null>(null);
  private readonly utilisateurs = signal<Utilisateur[] | null>(null);
  protected readonly transactions = signal<Transaction[] | null>(null);
  private readonly documents = signal<Document[] | null>(null);
  protected readonly journal = signal<JournalActivite[] | null>(null);

  protected readonly cartes = computed<Carte[]>(() => [
    { libelle: 'Terrains', valeur: this.terrains()?.length ?? null, icone: 'terrain', lien: '/terrains', couleur: 'bleu' },
    { libelle: 'Propriétaires', valeur: this.proprietaires()?.length ?? null, icone: 'proprietaire', lien: '/proprietaires', couleur: 'nuit' },
    { libelle: 'Utilisateurs', valeur: this.utilisateurs()?.length ?? null, icone: 'utilisateur', lien: '/utilisateurs', couleur: 'vert' },
    { libelle: 'Transactions', valeur: this.transactions()?.length ?? null, icone: 'transaction', lien: '/transactions', couleur: 'bleu' },
    { libelle: 'Documents', valeur: this.documents()?.length ?? null, icone: 'document', lien: '/documents', couleur: 'nuit' },
    {
      libelle: 'Transactions en attente',
      valeur: this.transactions()?.filter((t) => t.statut === 'EN_COURS').length ?? null,
      icone: 'journal', lien: '/transactions', couleur: 'orange',
    },
  ]);

  protected readonly indisponibles = computed(() => {
    if (this.chargement()) return [];
    const l: string[] = [];
    if (!this.terrains()) l.push('terrains');
    if (!this.proprietaires()) l.push('propriétaires');
    if (!this.utilisateurs()) l.push('utilisateurs');
    if (!this.transactions()) l.push('transactions');
    if (!this.documents()) l.push('documents');
    if (!this.journal()) l.push("journal d'activité");
    return l;
  });

  protected readonly repartition = computed(() => {
    const liste = this.terrains() ?? [];
    return TYPES_TERRAIN.map((t) => {
      const nombre = liste.filter((x) => x.typeTerrain === t.value).length;
      return { type: t.value, libelle: t.label, nombre, pourcentage: liste.length ? (nombre / liste.length) * 100 : 0 };
    });
  });

  protected readonly activites = computed(() =>
    [...(this.journal() ?? [])].sort((a, b) => b.dateHeure.localeCompare(a.dateHeure)).slice(0, 8),
  );

  ngOnInit(): void {
    this.charger();
  }

  protected charger(): void {
    this.chargement.set(true);
    forkJoin({
      terrains: ou(this.terrainService.lister()),
      proprietaires: ou(this.proprietaireService.lister()),
      utilisateurs: ou(this.utilisateurService.lister()),
      transactions: ou(this.transactionService.lister()),
      documents: ou(this.documentService.lister()),
      journal: ou(this.journalService.lister()),
    }).subscribe((r) => {
      this.terrains.set(r.terrains);
      this.proprietaires.set(r.proprietaires);
      this.utilisateurs.set(r.utilisateurs);
      this.transactions.set(r.transactions);
      this.documents.set(r.documents);
      this.journal.set(r.journal);
      this.chargement.set(false);
    });
  }
}
