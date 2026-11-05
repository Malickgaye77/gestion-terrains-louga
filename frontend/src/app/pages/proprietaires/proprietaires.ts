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
import { Proprietaire, Terrain } from '../../shared/models/models';
import { contient } from '../../shared/utils';

const TAILLE_PAGE = 10;

@Component({
  selector: 'app-proprietaires',
  imports: [ReactiveFormsModule, BadgeComponent, IconComponent, ModalComponent, PaginationComponent],
  template: `
    <div class="page-entete">
      <div>
        <h2>Propriétaires</h2>
        <p>Personnes physiques propriétaires de terrains sur le territoire communal.</p>
      </div>
      <button type="button" class="btn btn-primaire" (click)="ouvrirCreation()"><app-icon nom="plus" /> Ajouter un propriétaire</button>
    </div>

    <div class="carte">
      <div class="outils">
        <input class="recherche" type="search" placeholder="Rechercher par nom, prénom ou numéro d'identité…"
          [value]="recherche()" (input)="recherche.set($any($event.target).value); page.set(1)" />
        <button type="button" class="btn btn-secondaire" (click)="charger()" title="Actualiser"><app-icon nom="actualiser" /></button>
      </div>

      @if (chargement()) {
        <div class="etat-chargement"><span class="spinner"></span> Chargement des propriétaires…</div>
      } @else if (erreur()) {
        <div class="etat-erreur">{{ erreur() }}</div>
      } @else if (filtres().length === 0) {
        <div class="etat-vide">{{ liste().length === 0 ? 'Aucun propriétaire enregistré pour le moment.' : 'Aucun propriétaire ne correspond à votre recherche.' }}</div>
      } @else {
        <div class="table-conteneur">
          <table class="table">
            <thead><tr><th>Nom</th><th>Prénom</th><th>N° d'identité</th><th>Téléphone</th><th>Adresse</th><th>Email</th><th class="actions">Actions</th></tr></thead>
            <tbody>
              @for (p of pageCourante(); track p.idProprietaire) {
                <tr>
                  <td class="principal">{{ p.nom }}</td>
                  <td>{{ p.prenom }}</td>
                  <td>{{ p.numeroIdentite }}</td>
                  <td>{{ p.telephone || '—' }}</td>
                  <td>{{ p.adresse || '—' }}</td>
                  <td>{{ p.email || '—' }}</td>
                  <td class="actions">
                    <button type="button" class="btn-icone" title="Consulter" (click)="consulter(p)"><app-icon nom="oeil" /></button>
                    <button type="button" class="btn-icone" title="Modifier" (click)="ouvrirEdition(p)"><app-icon nom="crayon" /></button>
                    <button type="button" class="btn-icone danger" title="Supprimer" (click)="supprimer(p)"><app-icon nom="corbeille" /></button>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
        <app-pagination [total]="filtres().length" [taille]="taille" [(page)]="page" />
      }
    </div>

    @if (detail(); as p) {
      <app-modal titre="Détails du propriétaire" [large]="true" (fermer)="detail.set(null)">
        <dl class="details">
          <div><dt>Nom</dt><dd>{{ p.nom }}</dd></div>
          <div><dt>Prénom</dt><dd>{{ p.prenom }}</dd></div>
          <div><dt>Numéro d'identité</dt><dd>{{ p.numeroIdentite }}</dd></div>
          <div><dt>Téléphone</dt><dd>{{ p.telephone || '—' }}</dd></div>
          <div><dt>Email</dt><dd>{{ p.email || '—' }}</dd></div>
          <div><dt>Adresse</dt><dd>{{ p.adresse || '—' }}</dd></div>
        </dl>
        <h4 style="margin:22px 0 10px">Terrains détenus</h4>
        @if (terrainsDetail() === null) {
          <div class="etat-chargement" style="padding:14px"><span class="spinner"></span></div>
        } @else if (terrainsDetail()!.length === 0) {
          <div class="aide">Aucun terrain associé à ce propriétaire.</div>
        } @else {
          <ul style="margin:0;padding-left:18px;line-height:2">
            @for (t of terrainsDetail(); track t.idTerrain) {
              <li><strong>{{ t.numeroParcelle }}</strong> — {{ t.localisation }} <app-badge [valeur]="t.statutJuridique" /></li>
            }
          </ul>
        }
        <div pied style="display:contents">
          <button type="button" class="btn btn-secondaire" (click)="detail.set(null)">Fermer</button>
        </div>
      </app-modal>
    }

    @if (formOuvert()) {
      <app-modal [titre]="edition() ? 'Modifier le propriétaire' : 'Ajouter un propriétaire'" [large]="true" (fermer)="formOuvert.set(false)">
        <form id="form-prop" [formGroup]="form" (ngSubmit)="enregistrer()" novalidate>
          @if (erreurForm()) { <div class="alerte alerte-erreur" style="margin-bottom:14px">{{ erreurForm() }}</div> }
          <div class="grille-form">
            <div class="champ">
              <label class="obligatoire" for="p-nom">Nom</label>
              <input id="p-nom" formControlName="nom" [class.invalide]="inv('nom')" />
              @if (inv('nom')) { <span class="erreur-champ">Le nom est obligatoire (100 caractères max).</span> }
            </div>
            <div class="champ">
              <label class="obligatoire" for="p-prenom">Prénom</label>
              <input id="p-prenom" formControlName="prenom" [class.invalide]="inv('prenom')" />
              @if (inv('prenom')) { <span class="erreur-champ">Le prénom est obligatoire (100 caractères max).</span> }
            </div>
            <div class="champ">
              <label class="obligatoire" for="p-id">Numéro d'identité</label>
              <input id="p-id" formControlName="numeroIdentite" [class.invalide]="inv('numeroIdentite')" />
              @if (inv('numeroIdentite')) { <span class="erreur-champ">Le numéro d'identité est obligatoire (50 caractères max).</span> }
            </div>
            <div class="champ">
              <label for="p-tel">Téléphone</label>
              <input id="p-tel" formControlName="telephone" [class.invalide]="inv('telephone')" />
              @if (inv('telephone')) { <span class="erreur-champ">20 caractères maximum.</span> }
            </div>
            <div class="champ pleine">
              <label for="p-email">Email</label>
              <input id="p-email" type="email" formControlName="email" [class.invalide]="inv('email')" />
              @if (inv('email')) { <span class="erreur-champ">L'email n'est pas valide.</span> }
            </div>
            <div class="champ pleine">
              <label for="p-adr">Adresse</label>
              <input id="p-adr" formControlName="adresse" />
            </div>
          </div>
        </form>
        <div pied style="display:contents">
          <button type="button" class="btn btn-secondaire" (click)="formOuvert.set(false)">Annuler</button>
          <button type="submit" form="form-prop" class="btn btn-primaire" [disabled]="enCours()">
            @if (enCours()) { <span class="spinner"></span> } Enregistrer
          </button>
        </div>
      </app-modal>
    }
  `,
})
export class ProprietairesComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly service = inject(ProprietaireService);
  private readonly terrainService = inject(TerrainService);
  private readonly notif = inject(NotificationService);
  private readonly confirmation = inject(ConfirmService);

  protected readonly taille = TAILLE_PAGE;
  protected readonly liste = signal<Proprietaire[]>([]);
  protected readonly chargement = signal(true);
  protected readonly erreur = signal<string | null>(null);
  protected readonly recherche = signal('');
  protected readonly page = signal(1);

  protected readonly detail = signal<Proprietaire | null>(null);
  protected readonly terrainsDetail = signal<Terrain[] | null>(null);
  protected readonly formOuvert = signal(false);
  protected readonly edition = signal<Proprietaire | null>(null);
  protected readonly enCours = signal(false);
  protected readonly erreurForm = signal<string | null>(null);

  protected readonly form = this.fb.nonNullable.group({
    nom: ['', [Validators.required, Validators.maxLength(100)]],
    prenom: ['', [Validators.required, Validators.maxLength(100)]],
    numeroIdentite: ['', [Validators.required, Validators.maxLength(50)]],
    telephone: ['', Validators.maxLength(20)],
    adresse: [''],
    email: ['', [Validators.email, Validators.maxLength(150)]],
  });

  protected readonly filtres = computed(() =>
    this.liste().filter((p) => contient(this.recherche(), p.nom, p.prenom, p.numeroIdentite, `${p.prenom} ${p.nom}`)),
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
      next: (l) => { this.liste.set(l); this.chargement.set(false); },
      error: (e) => { this.erreur.set(messageErreur(e)); this.chargement.set(false); },
    });
  }

  protected inv(champ: keyof typeof this.form.controls): boolean {
    const c = this.form.controls[champ];
    return c.invalid && (c.touched || c.dirty);
  }

  protected consulter(p: Proprietaire): void {
    this.detail.set(p);
    this.terrainsDetail.set(null);
    this.terrainService.listerParProprietaire(p.idProprietaire).subscribe({
      next: (t) => this.terrainsDetail.set(t),
      error: (e) => { this.terrainsDetail.set([]); this.notif.erreur('Terrains indisponibles : ' + messageErreur(e)); },
    });
  }

  protected ouvrirCreation(): void {
    this.edition.set(null);
    this.erreurForm.set(null);
    this.form.reset();
    this.formOuvert.set(true);
  }

  protected ouvrirEdition(p: Proprietaire): void {
    this.edition.set(p);
    this.erreurForm.set(null);
    this.form.reset({
      nom: p.nom, prenom: p.prenom, numeroIdentite: p.numeroIdentite,
      telephone: p.telephone ?? '', adresse: p.adresse ?? '', email: p.email ?? '',
    });
    this.formOuvert.set(true);
  }

  protected enregistrer(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    const corps = {
      nom: v.nom.trim(), prenom: v.prenom.trim(), numeroIdentite: v.numeroIdentite.trim(),
      telephone: v.telephone.trim() || null, adresse: v.adresse.trim() || null, email: v.email.trim() || null,
    };
    const e = this.edition();
    this.enCours.set(true);
    this.erreurForm.set(null);
    (e ? this.service.modifier(e.idProprietaire, corps) : this.service.creer(corps)).subscribe({
      next: () => {
        this.enCours.set(false);
        this.formOuvert.set(false);
        this.notif.succes(e ? 'Propriétaire modifié avec succès.' : 'Propriétaire ajouté avec succès.');
        this.charger();
      },
      error: (err) => { this.enCours.set(false); this.erreurForm.set(messageErreur(err)); },
    });
  }

  protected async supprimer(p: Proprietaire): Promise<void> {
    const ok = await this.confirmation.confirmer(
      'Supprimer le propriétaire',
      `Voulez-vous vraiment supprimer ${p.prenom} ${p.nom} ? Cette action est irréversible.`,
      'Supprimer', true,
    );
    if (!ok) return;
    this.service.supprimer(p.idProprietaire).subscribe({
      next: () => { this.notif.succes('Propriétaire supprimé.'); this.charger(); },
      error: (err) => this.notif.erreur(messageErreur(err)),
    });
  }
}
