
import { DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { messageErreur } from '../../core/services/api.util';
import { ConfirmService } from '../../core/services/confirm.service';
import { NotificationService } from '../../core/services/notification.service';
import { ProprietaireService } from '../../core/services/proprietaire.service';
import { TerrainService } from '../../core/services/terrain.service';
import { TransactionService } from '../../core/services/transaction.service';
import { BadgeComponent } from '../../shared/components/badge';
import { IconComponent } from '../../shared/components/icon';
import { ModalComponent } from '../../shared/components/modal';
import { PaginationComponent } from '../../shared/components/pagination';
import {
  Proprietaire, Terrain, Transaction, TYPES_TRANSACTION,
  TypeTransaction, STATUTS_TRANSACTION,
} from '../../shared/models/models';
import { contient } from '../../shared/utils';

const TAILLE_PAGE = 10;

@Component({
  selector: 'app-transactions',
  imports: [
    ReactiveFormsModule, DatePipe, BadgeComponent,
    IconComponent, ModalComponent, PaginationComponent,
  ],
  template: `
    <div class="page-entete">
      <div>
        <h2>Transactions</h2>
        <p>Suivi des opérations foncières et des changements de propriétaires.</p>
      </div>
      <button type="button" class="btn btn-primaire" (click)="ouvrirCreation()">
        <app-icon nom="plus" /> Nouvelle transaction
      </button>
    </div>

    <div class="carte">
      <div class="outils">
        <input class="recherche" type="search"
          placeholder="Rechercher une parcelle ou un propriétaire…"
          [value]="recherche()"
          (input)="recherche.set($any($event.target).value); page.set(1)" />

        <select [value]="filtreStatut()"
          (change)="filtreStatut.set($any($event.target).value); page.set(1)"
          aria-label="Filtrer par statut">
          <option value="">Tous les statuts</option>
          @for (s of statuts; track s.value) {
            <option [value]="s.value">{{ s.label }}</option>
          }
        </select>

        <button type="button" class="btn btn-secondaire"
          (click)="charger()" title="Actualiser">
          <app-icon nom="actualiser" />
        </button>
      </div>

      @if (chargement()) {
        <div class="etat-chargement">
          <span class="spinner"></span> Chargement des transactions…
        </div>
      } @else if (erreur()) {
        <div class="etat-erreur">{{ erreur() }}</div>
      } @else if (filtres().length === 0) {
        <div class="etat-vide">
          {{ transactions().length === 0
            ? 'Aucune transaction enregistrée pour le moment.'
            : 'Aucune transaction ne correspond à votre recherche.' }}
        </div>
      } @else {
        <div class="table-conteneur">
          <table class="table">
            <thead>
              <tr>
                <th>Parcelle</th>
                <th>Type d'opération</th>
                <th>Nouveau propriétaire</th>
                <th>Date</th>
                <th>Statut</th>
                <th class="actions">Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (t of pageCourante(); track t.idTransaction) {
                <tr>
                  <td class="principal">{{ t.numeroParcelle || '—' }}</td>
                  <td><app-badge [valeur]="t.typeTransaction" couleur="nuit" /></td>
                  <td>{{ nomComplet(t) }}</td>
                  <td>{{ t.dateTransaction | date: 'dd/MM/yyyy' }}</td>
                  <td><app-badge [valeur]="t.statut" /></td>
                  <td class="actions">
                    <button type="button" class="btn-icone"
                      title="Consulter" (click)="detail.set(t)">
                      <app-icon nom="oeil" />
                    </button>
                    @if (t.statut === 'EN_COURS') {
                      <button type="button" class="btn-icone"
                        title="Valider" (click)="valider(t)">
                        <app-icon nom="valider" />
                      </button>
                      <button type="button" class="btn-icone danger"
                        title="Rejeter" (click)="rejeter(t)">
                        <app-icon nom="rejeter" />
                      </button>
                    }
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
        <app-pagination [total]="filtres().length"
          [taille]="taille" [(page)]="page" />
      }
    </div>

    @if (detail(); as t) {
      <app-modal titre="Détails de la transaction" [large]="true"
        (fermer)="detail.set(null)">
        <dl class="details">
          <div><dt>Numéro de transaction</dt><dd>{{ t.idTransaction }}</dd></div>
          <div><dt>Parcelle</dt><dd>{{ t.numeroParcelle || '—' }}</dd></div>
          <div><dt>Type d'opération</dt><dd><app-badge [valeur]="t.typeTransaction" couleur="nuit" /></dd></div>
          <div><dt>Nouveau propriétaire</dt><dd>{{ nomComplet(t) }}</dd></div>
          <div><dt>Date de transaction</dt><dd>{{ t.dateTransaction | date: 'dd/MM/yyyy à HH:mm' }}</dd></div>
          <div><dt>Statut</dt><dd><app-badge [valeur]="t.statut" /></dd></div>
          <div class="pleine"><dt>Observation</dt><dd>{{ t.observation || 'Aucune observation' }}</dd></div>
        </dl>
        <div pied style="display:contents">
          <button type="button" class="btn btn-secondaire"
            (click)="detail.set(null)">Fermer</button>
        </div>
      </app-modal>
    }

    @if (formOuvert()) {
      <app-modal titre="Nouvelle transaction" [large]="true"
        (fermer)="fermerForm()">
        <form id="form-transaction" [formGroup]="form"
          (ngSubmit)="enregistrer()" novalidate>

          @if (erreurForm()) {
            <div class="alerte alerte-erreur" style="margin-bottom:14px">
              {{ erreurForm() }}
            </div>
          }

          <div class="grille-form">
            <div class="champ">
              <label class="obligatoire" for="tr-type">Type d'opération</label>
              <select id="tr-type" formControlName="typeTransaction"
                [class.invalide]="inv('typeTransaction')">
                <option value="">— Choisir —</option>
                @for (t of types; track t.value) {
                  <option [value]="t.value">{{ t.label }}</option>
                }
              </select>
              @if (inv('typeTransaction')) {
                <span class="erreur-champ">Le type d'opération est obligatoire.</span>
              }
            </div>

            <div class="champ">
              <label class="obligatoire" for="tr-terrain">Terrain concerné</label>
              <select id="tr-terrain" formControlName="idTerrain"
                [class.invalide]="inv('idTerrain')">
                <option value="">— Choisir une parcelle —</option>
                @for (t of terrains(); track t.idTerrain) {
                  <option [value]="t.idTerrain">
                    {{ t.numeroParcelle }} — {{ t.localisation }}
                  </option>
                }
              </select>
              @if (inv('idTerrain')) {
                <span class="erreur-champ">Le terrain est obligatoire.</span>
              }
              @if (terrains().length === 0) {
                <span class="aide">Aucun terrain disponible.</span>
              }
            </div>

            <div class="champ pleine">
              <label class="obligatoire" for="tr-prop">Nouveau propriétaire</label>
              <select id="tr-prop" formControlName="idProprietaire"
                [class.invalide]="inv('idProprietaire')">
                <option value="">— Choisir un propriétaire —</option>
                @for (p of proprietaires(); track p.idProprietaire) {
                  <option [value]="p.idProprietaire">
                    {{ p.prenom }} {{ p.nom }} ({{ p.numeroIdentite }})
                  </option>
                }
              </select>
              @if (inv('idProprietaire')) {
                <span class="erreur-champ">Le nouveau propriétaire est obligatoire.</span>
              }
              @if (proprietaires().length === 0) {
                <span class="aide">Aucun propriétaire disponible : créez-en un d'abord.</span>
              }
              <span class="aide">
                Le changement de propriétaire sera effectué uniquement après validation de la transaction.
              </span>
            </div>

            <div class="champ pleine">
              <label for="tr-obs">Observation</label>
              <textarea id="tr-obs" formControlName="observation"></textarea>
            </div>
          </div>
        </form>

        <div pied style="display:contents">
          <button type="button" class="btn btn-secondaire"
            (click)="fermerForm()">Annuler</button>
          <button type="submit" form="form-transaction"
            class="btn btn-primaire" [disabled]="enCours()">
            @if (enCours()) { <span class="spinner"></span> }
            Enregistrer
          </button>
        </div>
      </app-modal>
    }
  `,
})
export class TransactionsComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly service = inject(TransactionService);
  private readonly terrainService = inject(TerrainService);
  private readonly proprietaireService = inject(ProprietaireService);
  private readonly notif = inject(NotificationService);
  private readonly confirmation = inject(ConfirmService);

  protected readonly types = TYPES_TRANSACTION;
  protected readonly statuts = STATUTS_TRANSACTION;
  protected readonly taille = TAILLE_PAGE;

  protected readonly transactions = signal<Transaction[]>([]);
  protected readonly terrains = signal<Terrain[]>([]);
  protected readonly proprietaires = signal<Proprietaire[]>([]);

  protected readonly chargement = signal(true);
  protected readonly erreur = signal<string | null>(null);
  protected readonly recherche = signal('');
  protected readonly filtreStatut = signal('');
  protected readonly page = signal(1);

  protected readonly detail = signal<Transaction | null>(null);
  protected readonly formOuvert = signal(false);
  protected readonly enCours = signal(false);
  protected readonly erreurForm = signal<string | null>(null);

  protected readonly form = this.fb.nonNullable.group({
    typeTransaction: ['' as TypeTransaction | '', Validators.required],
    idTerrain: ['' as string | number, Validators.required],
    idProprietaire: ['' as string | number, Validators.required],
    observation: [''],
  });

  protected readonly filtres = computed(() =>
    this.transactions().filter(t =>
      contient(this.recherche(), t.numeroParcelle ?? '') ||
      contient(this.recherche(), t.prenomProprietaire ?? '') ||
      contient(this.recherche(), t.nomProprietaire ?? '') ||
      (!this.recherche() && true)
    ).filter(t => !this.filtreStatut() || t.statut === this.filtreStatut()),
  );

  protected readonly pageCourante = computed(() => {
    const debut = (this.page() - 1) * TAILLE_PAGE;
    return this.filtres().slice(debut, debut + TAILLE_PAGE);
  });

  ngOnInit(): void {
    this.charger();
  }

  protected charger(): void {
    this.chargement.set(true);
    this.erreur.set(null);

    this.service.lister().subscribe({
      next: l => {
        this.transactions.set(l);
        this.chargement.set(false);
      },
      error: e => {
        this.erreur.set(messageErreur(e));
        this.chargement.set(false);
      },
    });
  }

  protected nomComplet(t: Transaction): string {
    return `${t.prenomProprietaire ?? ''} ${t.nomProprietaire ?? ''}`.trim() || '—';
  }

  protected inv(champ: keyof typeof this.form.controls): boolean {
    const c = this.form.controls[champ];
    return c.invalid && (c.touched || c.dirty);
  }

  protected ouvrirCreation(): void {
    this.erreurForm.set(null);
    this.form.reset({
      typeTransaction: '',
      idTerrain: '',
      idProprietaire: '',
      observation: '',
    });

    this.terrainService.lister().subscribe({
      next: l => this.terrains.set(l),
      error: e => this.notif.erreur('Liste des terrains indisponible : ' + messageErreur(e)),
    });

    this.proprietaireService.lister().subscribe({
      next: l => this.proprietaires.set(l),
      error: e => this.notif.erreur('Liste des propriétaires indisponible : ' + messageErreur(e)),
    });

    this.formOuvert.set(true);
  }

  protected fermerForm(): void {
    this.formOuvert.set(false);
  }

  protected enregistrer(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const v = this.form.getRawValue();
    const requete = {
      typeTransaction: v.typeTransaction as TypeTransaction,
      idTerrain: Number(v.idTerrain),
      idProprietaire: Number(v.idProprietaire),
      observation: v.observation.trim() || null,
    };

    this.enCours.set(true);
    this.erreurForm.set(null);

    this.service.creer(requete).subscribe({
      next: () => {
        this.enCours.set(false);
        this.formOuvert.set(false);
        this.notif.succes('Transaction enregistrée avec succès.');
        this.charger();
      },
      error: e => {
        this.enCours.set(false);
        this.erreurForm.set(messageErreur(e));
      },
    });
  }

  protected async valider(t: Transaction): Promise<void> {
    const ok = await this.confirmation.confirmer(
      'Valider la transaction',
      `Voulez-vous valider la transaction de la parcelle « ${t.numeroParcelle} » ? Le propriétaire actuel sera remplacé par le nouveau propriétaire.`,
      'Valider',
    );

    if (!ok) return;

    this.service.valider(t.idTransaction).subscribe({
      next: () => {
        this.notif.succes('Transaction validée. Le propriétaire du terrain a été mis à jour.');
        this.charger();
      },
      error: e => this.notif.erreur(messageErreur(e)),
    });
  }

  protected async rejeter(t: Transaction): Promise<void> {
    const ok = await this.confirmation.confirmer(
      'Rejeter la transaction',
      `Voulez-vous vraiment rejeter la transaction de la parcelle « ${t.numeroParcelle} » ?`,
      'Rejeter',
      true,
    );

    if (!ok) return;

    this.service.rejeter(t.idTransaction).subscribe({
      next: () => {
        this.notif.succes('Transaction rejetée.');
        this.charger();
      },
      error: e => this.notif.erreur(messageErreur(e)),
    });
  }
}
