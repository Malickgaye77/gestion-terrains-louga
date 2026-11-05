
import { DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { DocumentService } from '../../core/services/document.service';
import { TerrainService } from '../../core/services/terrain.service';
import { ProprietaireService } from '../../core/services/proprietaire.service';
import {
  Document as DocumentModele,
  DocumentRequest,
  Proprietaire,
  Terrain,
  TYPES_DOCUMENT,
  TypeDocument
} from '../../shared/models/models';

@Component({
  selector: 'app-documents',
  standalone: true,
  imports: [DatePipe, ReactiveFormsModule],
  template: `
    <div class="page-entete">
      <div>
        <h1>Gestion des documents</h1>
        <p>Consultez et enregistrez les documents associés aux terrains.</p>
      </div>
      <button class="btn btn-primaire" (click)="ouvrirFormulaire()">
        + Nouveau document
      </button>
    </div>

    <div class="carte">
      <div class="outils">
        <input
          type="search"
          placeholder="Rechercher un document, une parcelle ou un propriétaire..."
          (input)="recherche.set($any($event.target).value)"
        />
        <span>{{ documentsFiltres().length }} document(s)</span>
      </div>

      @if (chargement()) {
        <div class="etat-chargement">Chargement des documents...</div>
      } @else if (erreur()) {
        <div class="alerte">{{ erreur() }}</div>
      } @else if (documentsFiltres().length === 0) {
        <div class="etat-vide">Aucun document enregistré.</div>
      } @else {
        <div class="table-conteneur">
          <table class="table">
            <thead>
              <tr>
                <th>Document</th>
                <th>Type</th>
                <th>Parcelle</th>
                <th>Propriétaire</th>
                <th>Date d'ajout</th>
                <th>Description</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (doc of documentsFiltres(); track doc.idDocument) {
                <tr>
                  <td>{{ doc.nomDocument }}</td>
                  <td>{{ libelleType(doc.typeDocument) }}</td>
                  <td>{{ doc.numeroParcelle || '—' }}</td>
                  <td>{{ doc.nomProprietaire || '—' }}</td>
                  <td>{{ doc.dateAjout | date:'dd/MM/yyyy' }}</td>
                  <td>{{ doc.description || '—' }}</td>
                  <td class="actions">
                    <button
                      class="btn-icone"
                      title="Consulter le chemin du fichier"
                      (click)="consulter(doc)"
                    >👁</button>
                    <button
                      class="btn-icone"
                      title="Supprimer"
                      (click)="supprimer(doc)"
                    >🗑</button>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </div>

    @if (formulaireVisible()) {
      <div class="fond-modal">
        <div class="modal-contenu">
          <div class="modal-entete">
            <h2>Enregistrer un document</h2>
            <button class="btn-icone" (click)="fermerFormulaire()">✕</button>
          </div>

          <form [formGroup]="formulaire" (ngSubmit)="creer()">
            <div class="grille-form">
              <div class="champ">
                <label>Nom du document *</label>
                <input formControlName="nomDocument" placeholder="Ex : Titre foncier LOT-001" />
              </div>

              <div class="champ">
                <label>Type de document *</label>
                <select formControlName="typeDocument">
                  <option value="">Choisir un type</option>
                  @for (type of typesDocument; track type.value) {
                    <option [value]="type.value">{{ type.label }}</option>
                  }
                </select>
              </div>

              <div class="champ">
                <label>Terrain *</label>
                <select formControlName="idTerrain">
                  <option value="">Choisir une parcelle</option>
                  @for (terrain of terrains(); track terrain.idTerrain) {
                    <option [value]="terrain.idTerrain">
                      {{ terrain.numeroParcelle }} - {{ terrain.localisation }}
                    </option>
                  }
                </select>
              </div>

              <div class="champ">
                <label>Propriétaire *</label>
                <select formControlName="idProprietaire">
                  <option value="">Choisir un propriétaire</option>
                  @for (proprietaire of proprietaires(); track proprietaire.idProprietaire) {
                    <option [value]="proprietaire.idProprietaire">
                      {{ proprietaire.prenom }} {{ proprietaire.nom }}
                    </option>
                  }
                </select>
              </div>

              <div class="champ">
                <label>Chemin du fichier</label>
                <input formControlName="cheminFichier" placeholder="Ex : /documents/titre-001.pdf" />
              </div>

              <div class="champ">
                <label>Description</label>
                <textarea formControlName="description" rows="3" placeholder="Description du document"></textarea>
              </div>
            </div>

            @if (erreurFormulaire()) {
              <div class="alerte">{{ erreurFormulaire() }}</div>
            }

            <div class="actions-formulaire">
              <button type="button" class="btn btn-secondaire" (click)="fermerFormulaire()">
                Annuler
              </button>
              <button type="submit" class="btn btn-primaire" [disabled]="formulaire.invalid || enregistrement()">
                {{ enregistrement() ? 'Enregistrement...' : 'Enregistrer' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    }

    @if (documentSelectionne()) {
      <div class="fond-modal">
        <div class="modal-contenu">
          <div class="modal-entete">
            <h2>Détails du document</h2>
            <button class="btn-icone" (click)="documentSelectionne.set(null)">✕</button>
          </div>

          <p><strong>Nom :</strong> {{ documentSelectionne()!.nomDocument }}</p>
          <p><strong>Type :</strong> {{ libelleType(documentSelectionne()!.typeDocument) }}</p>
          <p><strong>Parcelle :</strong> {{ documentSelectionne()!.numeroParcelle || '—' }}</p>
          <p><strong>Propriétaire :</strong> {{ documentSelectionne()!.nomProprietaire || '—' }}</p>
          <p><strong>Chemin :</strong> {{ documentSelectionne()!.cheminFichier || 'Non renseigné' }}</p>
          <p><strong>Description :</strong> {{ documentSelectionne()!.description || 'Aucune description' }}</p>
          <p><strong>Date d'ajout :</strong> {{ documentSelectionne()!.dateAjout | date:'dd/MM/yyyy à HH:mm' }}</p>
        </div>
      </div>
    }
  `,
  styles: [`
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
      max-width: 750px;
      border-radius: 12px;
      padding: 24px;
      max-height: 90vh;
      overflow-y: auto;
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
    .champ input, .champ select, .champ textarea, .outils input {
      padding: 10px;
      border: 1px solid #d1d5db;
      border-radius: 6px;
      width: 100%;
      box-sizing: border-box;
    }
    .actions-formulaire {
      justify-content: flex-end;
      margin-top: 22px;
      margin-bottom: 0;
    }
    @media (max-width: 600px) {
      .grille-form { grid-template-columns: 1fr; }
    }
  `]
})
export class DocumentsComponent implements OnInit {
  private readonly documentService = inject(DocumentService);
  private readonly terrainService = inject(TerrainService);
  private readonly proprietaireService = inject(ProprietaireService);
  private readonly fb = inject(FormBuilder);

  documents = signal<DocumentModele[]>([]);
  terrains = signal<Terrain[]>([]);
  proprietaires = signal<Proprietaire[]>([]);
  recherche = signal('');
  chargement = signal(false);
  enregistrement = signal(false);
  erreur = signal('');
  erreurFormulaire = signal('');
  formulaireVisible = signal(false);
  documentSelectionne = signal<DocumentModele | null>(null);

  readonly typesDocument = TYPES_DOCUMENT;

  documentsFiltres = computed(() => {
    const terme = this.recherche().trim().toLowerCase();

    return this.documents().filter(doc =>
      `${doc.nomDocument} ${doc.typeDocument} ${doc.numeroParcelle ?? ''} ${doc.nomProprietaire ?? ''}`
        .toLowerCase()
        .includes(terme)
    );
  });

  formulaire = this.fb.group({
    nomDocument: ['', Validators.required],
    typeDocument: ['', Validators.required],
    idTerrain: ['', Validators.required],
    idProprietaire: ['', Validators.required],
    cheminFichier: [''],
    description: ['']
  });

  ngOnInit(): void {
    this.chargerDocuments();
  }

  chargerDocuments(): void {
    this.chargement.set(true);
    this.erreur.set('');

    this.documentService.lister().subscribe({
      next: donnees => {
        this.documents.set(donnees);
        this.chargement.set(false);
      },
      error: () => {
        this.erreur.set('Impossible de charger les documents.');
        this.chargement.set(false);
      }
    });
  }

  ouvrirFormulaire(): void {
    this.erreurFormulaire.set('');
    this.formulaire.reset();
    this.formulaireVisible.set(true);

    this.terrainService.lister().subscribe({
      next: donnees => this.terrains.set(donnees),
      error: () => this.erreurFormulaire.set('Impossible de charger les terrains.')
    });

    this.proprietaireService.lister().subscribe({
      next: donnees => this.proprietaires.set(donnees),
      error: () => this.erreurFormulaire.set('Impossible de charger les propriétaires.')
    });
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

    const demande: DocumentRequest = {
      nomDocument: valeurs.nomDocument!.trim(),
      typeDocument: valeurs.typeDocument as TypeDocument,
      cheminFichier: valeurs.cheminFichier?.trim() || null,
      description: valeurs.description?.trim() || null,
      idTerrain: Number(valeurs.idTerrain),
      idProprietaire: Number(valeurs.idProprietaire)
    };

    this.enregistrement.set(true);
    this.erreurFormulaire.set('');

    this.documentService.creer(demande).subscribe({
      next: () => {
        this.enregistrement.set(false);
        this.fermerFormulaire();
        this.chargerDocuments();
      },
      error: err => {
        this.enregistrement.set(false);
        this.erreurFormulaire.set(
          err.error?.message || 'Impossible d’enregistrer le document.'
        );
      }
    });
  }

  consulter(doc: DocumentModele): void {
    this.documentSelectionne.set(doc);
  }

  libelleType(type: TypeDocument): string {
    return this.typesDocument.find(t => t.value === type)?.label ?? type;
  }

  supprimer(doc: DocumentModele): void {
    if (!confirm(`Voulez-vous vraiment supprimer le document « ${doc.nomDocument} » ?`)) {
      return;
    }

    this.documentService.supprimer(doc.idDocument).subscribe({
      next: () => this.chargerDocuments(),
      error: err => this.erreur.set(
        err.error?.message || 'Impossible de supprimer ce document.'
      )
    });
  }
}
