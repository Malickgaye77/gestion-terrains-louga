import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { messageErreur } from '../../core/services/api.util';
import { ConfirmService } from '../../core/services/confirm.service';
import { NotificationService } from '../../core/services/notification.service';
import { ProprietaireService } from '../../core/services/proprietaire.service';
import { TerrainService } from '../../core/services/terrain.service';
import { BadgeComponent } from '../../shared/components/badge';
import { IconComponent } from '../../shared/components/icon';
import { ModalComponent } from '../../shared/components/modal';
import { PaginationComponent } from '../../shared/components/pagination';
import { SelecteurPositionComponent } from '../../shared/components/selecteur-position';
import {
  Proprietaire, STATUTS_JURIDIQUES, StatutJuridique, TYPES_TERRAIN, Terrain, TypeTerrain,
} from '../../shared/models/models';
import { contient } from '../../shared/utils';

const TAILLE_PAGE = 10;

@Component({
  selector: 'app-terrains',
  imports: [ReactiveFormsModule, DatePipe, DecimalPipe, BadgeComponent, IconComponent, ModalComponent, PaginationComponent, SelecteurPositionComponent],
  template: `
    <div class="page-entete">
      <div>
        <h2>Terrains</h2>
        <p>Registre des parcelles de la commune et de leur statut juridique.</p>
      </div>
      <button type="button" class="btn btn-primaire" (click)="ouvrirCreation()">
        <app-icon nom="plus" /> Ajouter un terrain
      </button>
    </div>

    <div class="carte">
      <div class="outils">
        <input class="recherche" type="search" placeholder="Rechercher par numéro de parcelle…"
          [value]="recherche()" (input)="recherche.set($any($event.target).value); page.set(1)" />
        <select [value]="filtreType()" (change)="filtreType.set($any($event.target).value); page.set(1)" aria-label="Filtrer par type">
          <option value="">Tous les types</option>
          @for (t of types; track t.value) { <option [value]="t.value">{{ t.label }}</option> }
        </select>
        <select [value]="filtreStatut()" (change)="filtreStatut.set($any($event.target).value); page.set(1)" aria-label="Filtrer par statut juridique">
          <option value="">Tous les statuts juridiques</option>
          @for (s of statuts; track s.value) { <option [value]="s.value">{{ s.label }}</option> }
        </select>
        <button type="button" class="btn btn-secondaire" (click)="charger()" title="Actualiser"><app-icon nom="actualiser" /></button>
      </div>

      @if (chargement()) {
        <div class="etat-chargement"><span class="spinner"></span> Chargement des terrains…</div>
      } @else if (erreur()) {
        <div class="etat-erreur">{{ erreur() }}</div>
      } @else if (filtres().length === 0) {
        <div class="etat-vide">{{ terrains().length === 0 ? 'Aucun terrain enregistré pour le moment.' : 'Aucun terrain ne correspond à votre recherche.' }}</div>
      } @else {
        <div class="table-conteneur">
          <table class="table">
            <thead>
              <tr><th>Parcelle</th><th>Localisation</th><th>Superficie</th><th>Type</th><th>Statut juridique</th><th>Propriétaire</th><th class="actions">Actions</th></tr>
            </thead>
            <tbody>
              @for (t of pageCourante(); track t.idTerrain) {
                <tr>
                  <td class="principal">{{ t.numeroParcelle }}</td>
                  <td>{{ t.localisation }}</td>
                  <td>{{ t.superficie | number: '1.0-2' : 'fr' }} m²</td>
                  <td><app-badge [valeur]="t.typeTerrain" couleur="nuit" /></td>
                  <td><app-badge [valeur]="t.statutJuridique" /></td>
                  <td>{{ t.prenomProprietaire }} {{ t.nomProprietaire }}</td>
                  <td class="actions">
                    <button type="button" class="btn-icone" title="Consulter" (click)="detail.set(t)"><app-icon nom="oeil" /></button>
                    <button type="button" class="btn-icone" title="Modifier" (click)="ouvrirEdition(t)"><app-icon nom="crayon" /></button>
                    <button type="button" class="btn-icone danger" title="Supprimer" (click)="supprimer(t)"><app-icon nom="corbeille" /></button>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
        <app-pagination [total]="filtres().length" [taille]="taille" [(page)]="page" />
      }
    </div>

    @if (detail(); as t) {
      <app-modal titre="Détails du terrain" [large]="true" (fermer)="detail.set(null)">
        <dl class="details">
          <div><dt>Numéro de parcelle</dt><dd>{{ t.numeroParcelle }}</dd></div>
          <div><dt>Localisation</dt><dd>{{ t.localisation }}</dd></div>
          <div><dt>Superficie</dt><dd>{{ t.superficie | number: '1.0-2' : 'fr' }} m²</dd></div>
          <div><dt>Date d'enregistrement</dt><dd>{{ t.dateEnregistrement | date: 'dd/MM/yyyy' }}</dd></div>
          <div><dt>Type de terrain</dt><dd><app-badge [valeur]="t.typeTerrain" couleur="nuit" /></dd></div>
          <div><dt>Statut juridique</dt><dd><app-badge [valeur]="t.statutJuridique" /></dd></div>
          <div class="pleine"><dt>Propriétaire actuel</dt><dd>{{ t.prenomProprietaire }} {{ t.nomProprietaire }}</dd></div>
          <div class="pleine">
            <dt>Position GPS</dt>
            <dd>
              @if (t.latitude != null && t.longitude != null) {
                <div>{{ t.latitude }}, {{ t.longitude }}</div>
                <app-selecteur-position [latitude]="t.latitude" [longitude]="t.longitude" [lecture]="true" style="margin-top:8px" />
              } @else {
                Non renseignée
              }
            </dd>
          </div>
          <div class="pleine"><dt>Observation</dt><dd>{{ t.observation || '—' }}</dd></div>
        </dl>
        <div pied style="display:contents">
          <button type="button" class="btn btn-secondaire" (click)="detail.set(null)">Fermer</button>
        </div>
      </app-modal>
    }

    @if (formOuvert()) {
      <app-modal [titre]="edition() ? 'Modifier le terrain' : 'Ajouter un terrain'" [large]="true" (fermer)="fermerForm()">
        <form id="form-terrain" [formGroup]="form" (ngSubmit)="enregistrer()" novalidate>
          @if (erreurForm()) { <div class="alerte alerte-erreur" style="margin-bottom:14px">{{ erreurForm() }}</div> }
          <div class="grille-form">
            <div class="champ">
              <label class="obligatoire" for="t-num">Numéro de parcelle</label>
              <input id="t-num" formControlName="numeroParcelle" [class.invalide]="inv('numeroParcelle')" />
              @if (inv('numeroParcelle')) { <span class="erreur-champ">Le numéro de parcelle est obligatoire.</span> }
            </div>
            <div class="champ">
              <label class="obligatoire" for="t-sup">Superficie (m²)</label>
              <input id="t-sup" type="number" step="0.01" formControlName="superficie" [class.invalide]="inv('superficie')" />
              @if (inv('superficie')) { <span class="erreur-champ">La superficie est obligatoire et doit être positive.</span> }
            </div>
            <div class="champ pleine">
              <label class="obligatoire" for="t-loc">Localisation</label>
              <input id="t-loc" formControlName="localisation" [class.invalide]="inv('localisation')" />
              @if (inv('localisation')) { <span class="erreur-champ">La localisation est obligatoire.</span> }
            </div>
            <div class="champ">
              <label class="obligatoire" for="t-type">Type de terrain</label>
              <select id="t-type" formControlName="typeTerrain" [class.invalide]="inv('typeTerrain')">
                <option value="">— Choisir —</option>
                @for (t of types; track t.value) { <option [value]="t.value">{{ t.label }}</option> }
              </select>
              @if (inv('typeTerrain')) { <span class="erreur-champ">Le type de terrain est obligatoire.</span> }
            </div>
            <div class="champ">
              <label class="obligatoire" for="t-stat">Statut juridique</label>
              <select id="t-stat" formControlName="statutJuridique" [class.invalide]="inv('statutJuridique')">
                <option value="">— Choisir —</option>
                @for (s of statuts; track s.value) { <option [value]="s.value">{{ s.label }}</option> }
              </select>
              @if (inv('statutJuridique')) { <span class="erreur-champ">Le statut juridique est obligatoire.</span> }
            </div>
            <div class="champ pleine">
              <label [class.obligatoire]="!edition()" for="t-prop">Propriétaire</label>
              @if (edition(); as e) {
                <input id="t-prop" disabled [value]="e.prenomProprietaire + ' ' + e.nomProprietaire" />
                <span class="aide">Le propriétaire ne se modifie pas ici : tout changement de propriétaire passe par une transaction validée.</span>
              } @else {
                <select id="t-prop" formControlName="idProprietaire" [class.invalide]="inv('idProprietaire')">
                  <option value="">— Choisir un propriétaire —</option>
                  @for (p of proprietaires(); track p.idProprietaire) {
                    <option [value]="p.idProprietaire">{{ p.prenom }} {{ p.nom }} ({{ p.numeroIdentite }})</option>
                  }
                </select>
                @if (inv('idProprietaire')) { <span class="erreur-champ">Le propriétaire est obligatoire.</span> }
                @if (proprietaires().length === 0) { <span class="aide">Aucun propriétaire disponible : créez-en un d'abord.</span> }
              }
            </div>
            <div class="champ pleine">
              <label>Position sur la carte (facultatif)</label>
              <app-selecteur-position
                [latitude]="form.controls.latitude.value"
                [longitude]="form.controls.longitude.value"
                (positionChange)="definirPosition($event)" />
              <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap">
                <span class="aide">Cliquez sur la carte pour placer le terrain. Vous pouvez aussi saisir les coordonnées.</span>
                <button type="button" class="btn btn-secondaire btn-sm" (click)="form.patchValue({ latitude: null, longitude: null })">
                  Effacer la position
                </button>
              </div>
            </div>
            <div class="champ">
              <label for="t-lat">Latitude</label>
              <input id="t-lat" type="number" step="0.000001" formControlName="latitude" [class.invalide]="inv('latitude')" />
              @if (inv('latitude')) { <span class="erreur-champ">La latitude doit être comprise entre -90 et 90.</span> }
            </div>
            <div class="champ">
              <label for="t-lng">Longitude</label>
              <input id="t-lng" type="number" step="0.000001" formControlName="longitude" [class.invalide]="inv('longitude')" />
              @if (inv('longitude')) { <span class="erreur-champ">La longitude doit être comprise entre -180 et 180.</span> }
            </div>
            <div class="champ pleine">
              <label for="t-obs">Observation</label>
              <textarea id="t-obs" formControlName="observation"></textarea>
            </div>
          </div>
        </form>
        <div pied style="display:contents">
          <button type="button" class="btn btn-secondaire" (click)="fermerForm()">Annuler</button>
          <button type="submit" form="form-terrain" class="btn btn-primaire" [disabled]="enCours()">
            @if (enCours()) { <span class="spinner"></span> } Enregistrer
          </button>
        </div>
      </app-modal>
    }
  `,
})
export class TerrainsComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly service = inject(TerrainService);
  private readonly proprietaireService = inject(ProprietaireService);
  private readonly notif = inject(NotificationService);
  private readonly confirmation = inject(ConfirmService);

  protected readonly types = TYPES_TERRAIN;
  protected readonly statuts = STATUTS_JURIDIQUES;
  protected readonly taille = TAILLE_PAGE;

  protected readonly terrains = signal<Terrain[]>([]);
  protected readonly proprietaires = signal<Proprietaire[]>([]);
  protected readonly chargement = signal(true);
  protected readonly erreur = signal<string | null>(null);

  protected readonly recherche = signal('');
  protected readonly filtreType = signal('');
  protected readonly filtreStatut = signal('');
  protected readonly page = signal(1);

  protected readonly detail = signal<Terrain | null>(null);
  protected readonly formOuvert = signal(false);
  protected readonly edition = signal<Terrain | null>(null);
  protected readonly enCours = signal(false);
  protected readonly erreurForm = signal<string | null>(null);

  protected readonly form = this.fb.nonNullable.group({
    numeroParcelle: ['', Validators.required],
    superficie: [null as number | null, [Validators.required, Validators.min(0.01)]],
    localisation: ['', Validators.required],
    typeTerrain: ['' as TypeTerrain | '', Validators.required],
    statutJuridique: ['' as StatutJuridique | '', Validators.required],
    observation: [''],
    idProprietaire: ['' as string | number, Validators.required],
    latitude: [null as number | null, [Validators.min(-90), Validators.max(90)]],
    longitude: [null as number | null, [Validators.min(-180), Validators.max(180)]],
  });

  protected readonly filtres = computed(() =>
    this.terrains().filter(
      (t) =>
        contient(this.recherche(), t.numeroParcelle) &&
        (!this.filtreType() || t.typeTerrain === this.filtreType()) &&
        (!this.filtreStatut() || t.statutJuridique === this.filtreStatut()),
    ),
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
      next: (l) => { this.terrains.set(l); this.chargement.set(false); },
      error: (e) => { this.erreur.set(messageErreur(e)); this.chargement.set(false); },
    });
  }

  protected inv(champ: keyof typeof this.form.controls): boolean {
    const c = this.form.controls[champ];
    return c.invalid && (c.touched || c.dirty);
  }

  private chargerProprietaires(): void {
    this.proprietaireService.lister().subscribe({
      next: (l) => this.proprietaires.set(l),
      error: (e) => this.notif.erreur('Liste des propriétaires indisponible : ' + messageErreur(e)),
    });
  }

  protected ouvrirCreation(): void {
    this.edition.set(null);
    this.erreurForm.set(null);
    this.form.reset({ numeroParcelle: '', superficie: null, localisation: '', typeTerrain: '', statutJuridique: '', observation: '', idProprietaire: '', latitude: null, longitude: null });
    this.form.controls.idProprietaire.enable();
    this.chargerProprietaires();
    this.formOuvert.set(true);
  }

  protected ouvrirEdition(t: Terrain): void {
    this.edition.set(t);
    this.erreurForm.set(null);
    this.form.reset({
      numeroParcelle: t.numeroParcelle, superficie: t.superficie, localisation: t.localisation,
      typeTerrain: t.typeTerrain, statutJuridique: t.statutJuridique, observation: t.observation ?? '',
      idProprietaire: t.idProprietaire ?? '',
      latitude: t.latitude,
      longitude: t.longitude,
    });
    // Le propriétaire n'est pas modifiable : le champ est exclu du formulaire.
    this.form.controls.idProprietaire.disable();
    this.formOuvert.set(true);
  }

  protected fermerForm(): void {
    this.formOuvert.set(false);
  }

  protected definirPosition(p: { latitude: number; longitude: number }): void {
    this.form.patchValue({ latitude: p.latitude, longitude: p.longitude });
    this.form.markAsDirty();
  }

  protected enregistrer(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    const latitude = v.latitude === null || v.latitude === undefined ? null : Number(v.latitude);
    const longitude = v.longitude === null || v.longitude === undefined ? null : Number(v.longitude);
    if ((latitude === null) !== (longitude === null)) {
      this.erreurForm.set('Renseignez la latitude et la longitude, ou aucune des deux.');
      return;
    }
    const base = {
      numeroParcelle: v.numeroParcelle.trim(),
      superficie: Number(v.superficie),
      localisation: v.localisation.trim(),
      typeTerrain: v.typeTerrain as TypeTerrain,
      statutJuridique: v.statutJuridique as StatutJuridique,
      observation: v.observation.trim() || null,
      latitude,
      longitude,
    };
    const e = this.edition();
    this.enCours.set(true);
    this.erreurForm.set(null);
    const requete = e
      ? this.service.modifier(e.idTerrain, base)
      : this.service.creer({ ...base, idProprietaire: Number(v.idProprietaire) });
    requete.subscribe({
      next: () => {
        this.enCours.set(false);
        this.formOuvert.set(false);
        this.notif.succes(e ? 'Terrain modifié avec succès.' : 'Terrain ajouté avec succès.');
        this.charger();
      },
      error: (err) => { this.enCours.set(false); this.erreurForm.set(messageErreur(err)); },
    });
  }

  protected async supprimer(t: Terrain): Promise<void> {
    const ok = await this.confirmation.confirmer(
      'Supprimer le terrain',
      `Voulez-vous vraiment supprimer la parcelle « ${t.numeroParcelle} » ? Cette action est irréversible.`,
      'Supprimer', true,
    );
    if (!ok) return;
    this.service.supprimer(t.idTerrain).subscribe({
      next: () => { this.notif.succes('Terrain supprimé.'); this.charger(); },
      error: (err) => this.notif.erreur(messageErreur(err)),
    });
  }
}

