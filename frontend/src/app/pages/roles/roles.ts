import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { messageErreur } from '../../core/services/api.util';
import { AuthService } from '../../core/services/auth.service';
import { ConfirmService } from '../../core/services/confirm.service';
import { NotificationService } from '../../core/services/notification.service';
import { RoleService } from '../../core/services/role.service';
import { IconComponent } from '../../shared/components/icon';
import { ModalComponent } from '../../shared/components/modal';
import { Role } from '../../shared/models/models';

@Component({
  selector: 'app-roles',
  imports: [ReactiveFormsModule, IconComponent, ModalComponent],
  template: `
    <div class="page-entete">
      <div>
        <h2>Rôles</h2>
        <p>Rôles attribuables aux utilisateurs de la plateforme.</p>
      </div>
      @if (auth.estAdministrateur()) {
        <button type="button" class="btn btn-primaire" (click)="ouvrirCreation()"><app-icon nom="plus" /> Ajouter un rôle</button>
      }
    </div>

    @if (!auth.estAdministrateur()) {
      <div class="alerte alerte-info" style="margin-bottom:16px">
        La création, la modification et la suppression des rôles sont réservées aux administrateurs.
      </div>
    }

    <div class="carte">
      @if (chargement()) {
        <div class="etat-chargement"><span class="spinner"></span> Chargement des rôles…</div>
      } @else if (erreur()) {
        <div class="etat-erreur">{{ erreur() }}</div>
      } @else if (liste().length === 0) {
        <div class="etat-vide">Aucun rôle défini pour le moment.</div>
      } @else {
        <div class="table-conteneur">
          <table class="table">
            <thead><tr><th>Rôle</th><th>Description</th><th class="actions">Actions</th></tr></thead>
            <tbody>
              @for (r of liste(); track r.idRole) {
                <tr>
                  <td class="principal">{{ r.nomRole }}</td>
                  <td>{{ r.description || '—' }}</td>
                  <td class="actions">
                    <button type="button" class="btn-icone" title="Consulter" (click)="detail.set(r)"><app-icon nom="oeil" /></button>
                    @if (auth.estAdministrateur()) {
                      <button type="button" class="btn-icone" title="Modifier" (click)="ouvrirEdition(r)"><app-icon nom="crayon" /></button>
                      <button type="button" class="btn-icone danger" title="Supprimer" (click)="supprimer(r)"><app-icon nom="corbeille" /></button>
                    }
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </div>

    @if (detail(); as r) {
      <app-modal titre="Détails du rôle" (fermer)="detail.set(null)">
        <dl class="details">
          <div class="pleine"><dt>Nom du rôle</dt><dd>{{ r.nomRole }}</dd></div>
          <div class="pleine"><dt>Description</dt><dd>{{ r.description || '—' }}</dd></div>
        </dl>
        <div pied style="display:contents"><button type="button" class="btn btn-secondaire" (click)="detail.set(null)">Fermer</button></div>
      </app-modal>
    }

    @if (formOuvert()) {
      <app-modal [titre]="edition() ? 'Modifier le rôle' : 'Ajouter un rôle'" (fermer)="formOuvert.set(false)">
        <form id="form-role" [formGroup]="form" (ngSubmit)="enregistrer()" novalidate>
          @if (erreurForm()) { <div class="alerte alerte-erreur" style="margin-bottom:14px">{{ erreurForm() }}</div> }
          <div class="grille-form">
            <div class="champ pleine">
              <label class="obligatoire" for="r-nom">Nom du rôle</label>
              <input id="r-nom" formControlName="nomRole" [class.invalide]="form.controls.nomRole.invalid && form.controls.nomRole.touched" placeholder="Ex. AGENT_COMMUNAL" />
              @if (form.controls.nomRole.invalid && form.controls.nomRole.touched) { <span class="erreur-champ">Le nom du rôle est obligatoire.</span> }
            </div>
            <div class="champ pleine">
              <label for="r-desc">Description</label>
              <textarea id="r-desc" formControlName="description"></textarea>
            </div>
          </div>
        </form>
        <div pied style="display:contents">
          <button type="button" class="btn btn-secondaire" (click)="formOuvert.set(false)">Annuler</button>
          <button type="submit" form="form-role" class="btn btn-primaire" [disabled]="enCours()">
            @if (enCours()) { <span class="spinner"></span> } Enregistrer
          </button>
        </div>
      </app-modal>
    }
  `,
})
export class RolesComponent implements OnInit {
  protected readonly auth = inject(AuthService);
  private readonly fb = inject(FormBuilder);
  private readonly service = inject(RoleService);
  private readonly notif = inject(NotificationService);
  private readonly confirmation = inject(ConfirmService);

  protected readonly liste = signal<Role[]>([]);
  protected readonly chargement = signal(true);
  protected readonly erreur = signal<string | null>(null);
  protected readonly detail = signal<Role | null>(null);
  protected readonly formOuvert = signal(false);
  protected readonly edition = signal<Role | null>(null);
  protected readonly enCours = signal(false);
  protected readonly erreurForm = signal<string | null>(null);

  protected readonly form = this.fb.nonNullable.group({
    nomRole: ['', Validators.required],
    description: [''],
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

  protected ouvrirCreation(): void {
    this.edition.set(null);
    this.erreurForm.set(null);
    this.form.reset();
    this.formOuvert.set(true);
  }

  protected ouvrirEdition(r: Role): void {
    this.edition.set(r);
    this.erreurForm.set(null);
    this.form.reset({ nomRole: r.nomRole, description: r.description ?? '' });
    this.formOuvert.set(true);
  }

  protected enregistrer(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    const corps = { nomRole: v.nomRole.trim(), description: v.description.trim() || null };
    const e = this.edition();
    this.enCours.set(true);
    this.erreurForm.set(null);
    (e ? this.service.modifier(e.idRole, corps) : this.service.creer(corps)).subscribe({
      next: () => {
        this.enCours.set(false);
        this.formOuvert.set(false);
        this.notif.succes(e ? 'Rôle modifié avec succès.' : 'Rôle créé avec succès.');
        this.charger();
      },
      error: (err) => { this.enCours.set(false); this.erreurForm.set(messageErreur(err)); },
    });
  }

  protected async supprimer(r: Role): Promise<void> {
    const ok = await this.confirmation.confirmer(
      'Supprimer le rôle', `Voulez-vous vraiment supprimer le rôle « ${r.nomRole} » ?`, 'Supprimer', true,
    );
    if (!ok) return;
    this.service.supprimer(r.idRole).subscribe({
      next: () => { this.notif.succes('Rôle supprimé.'); this.charger(); },
      error: (err) => this.notif.erreur(messageErreur(err)),
    });
  }
}
