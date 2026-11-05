
import { DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { UtilisateurService } from '../../core/services/utilisateur.service';
import { RoleService } from '../../core/services/role.service';
import { Utilisateur, UtilisateurRequest, Role } from '../../shared/models/models';

@Component({
  selector: 'app-utilisateurs',
  standalone: true,
  imports: [DatePipe, ReactiveFormsModule],
  template: `
    <div class="page-entete">
      <div>
        <h1>Gestion des utilisateurs</h1>
        <p>Gérez les comptes des agents et administrateurs de la plateforme.</p>
      </div>
      <button class="btn btn-primaire" (click)="ouvrirFormulaire()">
        + Nouvel utilisateur
      </button>
    </div>

    <div class="carte">
      <div class="outils">
        <input
          type="search"
          placeholder="Rechercher par nom, prénom ou email..."
          (input)="recherche.set($any($event.target).value)"
        />
        <span>{{ utilisateursFiltres().length }} utilisateur(s)</span>
      </div>

      @if (chargement()) {
        <div class="etat-chargement">Chargement des utilisateurs...</div>
      } @else if (erreur()) {
        <div class="alerte">{{ erreur() }}</div>
      } @else if (utilisateursFiltres().length === 0) {
        <div class="etat-vide">Aucun utilisateur trouvé.</div>
      } @else {
        <div class="table-conteneur">
          <table class="table">
            <thead>
              <tr>
                <th>Utilisateur</th>
                <th>Email</th>
                <th>Téléphone</th>
                <th>Rôle</th>
                <th>Statut</th>
                <th>Date de création</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (u of utilisateursFiltres(); track u.idUtilisateur) {
                <tr>
                  <td>{{ u.prenom }} {{ u.nom }}</td>
                  <td>{{ u.email }}</td>
                  <td>{{ u.telephone || '—' }}</td>
                  <td>
                    <span class="role-badge">
                      {{ u.nomRole || 'Non attribué' }}
                    </span>
                  </td>
                  <td>
                    <span class="badge-statut" [class.actif]="u.statutCompte === 'ACTIF'">
                      {{ u.statutCompte }}
                    </span>
                  </td>
                  <td>{{ u.dateCreation | date:'dd/MM/yyyy' }}</td>
                  <td class="actions">
                    <button
                      type="button"
                      class="btn btn-role"
                      (click)="ouvrirAttributionRole(u)"
                    >
                      Modifier rôle
                    </button>

                    @if (u.statutCompte === 'ACTIF') {
                      <button class="btn btn-secondaire" (click)="changerStatut(u, false)">
                        Désactiver
                      </button>
                    } @else {
                      <button class="btn btn-secondaire" (click)="changerStatut(u, true)">
                        Activer
                      </button>
                    }

                    <button class="btn-icone" title="Supprimer" (click)="supprimer(u)">
                      🗑
                    </button>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </div>

    <!-- Fenêtre de création -->
    @if (formulaireVisible()) {
      <div class="fond-modal" (click)="fermerFormulaire()">
        <div class="modal-contenu" (click)="$event.stopPropagation()">
          <div class="modal-entete">
            <h2>Créer un utilisateur</h2>
            <button type="button" class="btn-icone" (click)="fermerFormulaire()">✕</button>
          </div>

          <form [formGroup]="formulaire" (ngSubmit)="creer()">
            <div class="grille-form">
              <div class="champ">
                <label>Nom</label>
                <input formControlName="nom" placeholder="Nom" />
              </div>

              <div class="champ">
                <label>Prénom</label>
                <input formControlName="prenom" placeholder="Prénom" />
              </div>

              <div class="champ">
                <label>Email</label>
                <input type="email" formControlName="email" placeholder="exemple@gmail.com" />
              </div>

              <div class="champ">
                <label>Téléphone</label>
                <input formControlName="telephone" placeholder="Téléphone" />
              </div>

              <div class="champ">
                <label>Mot de passe</label>
                <input type="password" formControlName="motDePasse" placeholder="Mot de passe" />
              </div>

              <div class="champ">
                <label>Rôle</label>
                <select formControlName="idRole">
                  <option [ngValue]="null">Choisir un rôle</option>
                  @for (role of roles(); track role.idRole) {
                    <option [ngValue]="role.idRole">{{ role.nomRole }}</option>
                  }
                </select>
              </div>
            </div>

            @if (erreurFormulaire()) {
              <div class="alerte">{{ erreurFormulaire() }}</div>
            }

            <div class="actions-formulaire">
              <button type="button" class="btn btn-secondaire" (click)="fermerFormulaire()">
                Annuler
              </button>
              <button
                type="submit"
                class="btn btn-primaire"
                [disabled]="formulaire.invalid || enregistrement()"
              >
                {{ enregistrement() ? 'Enregistrement...' : 'Créer le compte' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    }

    <!-- Fenêtre de modification du rôle -->
    @if (utilisateurRole()) {
      <div class="fond-modal" (click)="fermerAttributionRole()">
        <div class="modal-contenu modal-role" (click)="$event.stopPropagation()">
          <div class="modal-entete">
            <h2>Modifier le rôle</h2>
            <button type="button" class="btn-icone" (click)="fermerAttributionRole()">✕</button>
          </div>

          <p>
            Utilisateur :
            <strong>{{ utilisateurRole()!.prenom }} {{ utilisateurRole()!.nom }}</strong>
          </p>

          <div class="champ">
            <label>Nouveau rôle</label>
            <select
              [value]="roleSelectionne()"
              (change)="roleSelectionne.set(+$any($event.target).value)"
            >
              <option value="0">Choisir un rôle</option>
              @for (role of roles(); track role.idRole) {
                <option [value]="role.idRole">{{ role.nomRole }}</option>
              }
            </select>
          </div>

          @if (erreurRole()) {
            <div class="alerte">{{ erreurRole() }}</div>
          }

          <div class="actions-formulaire">
            <button type="button" class="btn btn-secondaire" (click)="fermerAttributionRole()">
              Annuler
            </button>
            <button
              type="button"
              class="btn btn-primaire"
              [disabled]="!roleSelectionne() || attributionEnCours()"
              (click)="attribuerRole()"
            >
              {{ attributionEnCours() ? 'Modification...' : 'Enregistrer' }}
            </button>
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    .badge-statut {
      padding: 4px 9px;
      border-radius: 12px;
      background: #fef3c7;
      color: #92400e;
      font-size: 12px;
    }

    .badge-statut.actif {
      background: #dcfce7;
      color: #166534;
    }

    .role-badge {
      display: inline-block;
      padding: 5px 9px;
      border-radius: 6px;
      background: #e0e7ff;
      color: #3730a3;
      font-size: 12px;
      font-weight: 600;
    }

    .btn-role {
      background: #eff6ff;
      color: #1d4ed8;
      border: 1px solid #bfdbfe;
    }

    .btn-role:hover {
      background: #dbeafe;
    }

    .fond-modal {
      position: fixed;
      inset: 0;
      z-index: 1000;
      background: rgba(15, 23, 42, .55);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
    }

    .modal-contenu {
      background: white;
      width: 100%;
      max-width: 650px;
      border-radius: 12px;
      padding: 24px;
      max-height: 90vh;
      overflow-y: auto;
    }

    .modal-role {
      max-width: 450px;
    }

    .modal-entete, .actions-formulaire {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      margin-bottom: 20px;
    }

    .grille-form {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 16px;
    }

    .champ {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .champ input, .champ select, .outils input {
      padding: 10px;
      border: 1px solid #d1d5db;
      border-radius: 6px;
      width: 100%;
      box-sizing: border-box;
      background: white;
    }

    .actions-formulaire {
      justify-content: flex-end;
      margin-top: 22px;
      margin-bottom: 0;
    }

    @media (max-width: 600px) {
      .grille-form {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class UtilisateursComponent implements OnInit {
  private readonly utilisateurService = inject(UtilisateurService);
  private readonly roleService = inject(RoleService);
  private readonly fb = inject(FormBuilder);

  utilisateurs = signal<Utilisateur[]>([]);
  roles = signal<Role[]>([]);
  recherche = signal('');
  chargement = signal(false);
  enregistrement = signal(false);
  attributionEnCours = signal(false);
  erreur = signal('');
  erreurFormulaire = signal('');
  erreurRole = signal('');
  formulaireVisible = signal(false);

  utilisateurRole = signal<Utilisateur | null>(null);
  roleSelectionne = signal(0);

  utilisateursFiltres = computed(() => {
    const terme = this.recherche().trim().toLowerCase();

    return this.utilisateurs().filter(u =>
      `${u.nom} ${u.prenom} ${u.email} ${u.nomRole ?? ''}`
        .toLowerCase()
        .includes(terme)
    );
  });

  formulaire = this.fb.group({
    nom: ['', Validators.required],
    prenom: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    telephone: [''],
    motDePasse: ['', [Validators.required, Validators.minLength(6)]],
    idRole: [null as number | null, Validators.required]
  });

  ngOnInit(): void {
    this.chargerUtilisateurs();
    this.chargerRoles();
  }

  chargerRoles(): void {
    this.roleService.lister().subscribe({
      next: donnees => this.roles.set(donnees),
      error: () => this.erreur.set('Impossible de charger les rôles.')
    });
  }

  chargerUtilisateurs(): void {
    this.chargement.set(true);
    this.erreur.set('');

    this.utilisateurService.lister().subscribe({
      next: donnees => {
        this.utilisateurs.set(donnees);
        this.chargement.set(false);
      },
      error: () => {
        this.erreur.set('Impossible de charger les utilisateurs.');
        this.chargement.set(false);
      }
    });
  }

  ouvrirFormulaire(): void {
    this.formulaire.reset();
    this.erreurFormulaire.set('');
    this.formulaireVisible.set(true);
  }

  fermerFormulaire(): void {
    this.formulaireVisible.set(false);
  }

  creer(): void {
    if (this.formulaire.invalid) {
      this.formulaire.markAllAsTouched();
      return;
    }

    const valeurs = this.formulaire.getRawValue();

    const demande: UtilisateurRequest = {
      nom: valeurs.nom!.trim(),
      prenom: valeurs.prenom!.trim(),
      email: valeurs.email!.trim(),
      telephone: valeurs.telephone?.trim() || null,
      motDePasse: valeurs.motDePasse!,
      idRole: null
    };

    const idRole = valeurs.idRole!;

    this.enregistrement.set(true);
    this.erreurFormulaire.set('');

    this.utilisateurService.inscrire(demande).subscribe({
      next: utilisateur => {
        this.utilisateurService.attribuerRole(utilisateur.idUtilisateur, idRole).subscribe({
          next: () => {
            this.enregistrement.set(false);
            this.fermerFormulaire();
            this.chargerUtilisateurs();
          },
          error: err => {
            this.enregistrement.set(false);
            this.erreurFormulaire.set(
              err.error?.message ||
              'Le compte a été créé, mais son rôle n’a pas pu être attribué. Vous pouvez le modifier depuis le tableau.'
            );
            this.chargerUtilisateurs();
          }
        });
      },
      error: err => {
        this.enregistrement.set(false);
        this.erreurFormulaire.set(
          err.error?.message || 'Une erreur est survenue lors de la création.'
        );
      }
    });
  }

  ouvrirAttributionRole(utilisateur: Utilisateur): void {
    const roleActuel = this.roles().find(r => r.nomRole === utilisateur.nomRole);

    this.utilisateurRole.set(utilisateur);
    this.roleSelectionne.set(roleActuel?.idRole ?? 0);
    this.erreurRole.set('');
  }

  fermerAttributionRole(): void {
    this.utilisateurRole.set(null);
    this.roleSelectionne.set(0);
    this.erreurRole.set('');
  }

  attribuerRole(): void {
    const utilisateur = this.utilisateurRole();
    const idRole = this.roleSelectionne();

    if (!utilisateur || !idRole) {
      this.erreurRole.set('Veuillez sélectionner un rôle.');
      return;
    }

    this.attributionEnCours.set(true);
    this.erreurRole.set('');

    this.utilisateurService.attribuerRole(utilisateur.idUtilisateur, idRole).subscribe({
      next: () => {
        this.attributionEnCours.set(false);
        this.fermerAttributionRole();
        this.chargerUtilisateurs();
      },
      error: err => {
        this.attributionEnCours.set(false);
        this.erreurRole.set(
          err.error?.message || 'Impossible de modifier le rôle de cet utilisateur.'
        );
      }
    });
  }

  changerStatut(utilisateur: Utilisateur, activer: boolean): void {
    const action = activer
      ? this.utilisateurService.activer(utilisateur.idUtilisateur)
      : this.utilisateurService.desactiver(utilisateur.idUtilisateur);

    action.subscribe({
      next: () => this.chargerUtilisateurs(),
      error: err => this.erreur.set(
        err.error?.message || 'Impossible de modifier le statut du compte.'
      )
    });
  }

  supprimer(utilisateur: Utilisateur): void {
    if (!confirm(`Voulez-vous vraiment supprimer le compte de ${utilisateur.prenom} ${utilisateur.nom} ?`)) {
      return;
    }

    this.utilisateurService.supprimer(utilisateur.idUtilisateur).subscribe({
      next: () => this.chargerUtilisateurs(),
      error: err => this.erreur.set(
        err.error?.message || 'Impossible de supprimer cet utilisateur.'
      )
    });
  }
}
