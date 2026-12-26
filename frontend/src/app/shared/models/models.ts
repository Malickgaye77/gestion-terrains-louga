// Modèles alignés exactement sur les DTO du backend (sn.louga.gestionterrains.dto / enums).

export type TypeTerrain = 'RESIDENTIEL' | 'COMMERCIAL' | 'AGRICOLE' | 'INDUSTRIEL';
export type StatutJuridique = 'TITRE_FONCIER' | 'PERMIS_OCCUPER' | 'BAIL' | 'LITIGE' | 'NON_SECURISE';
export type TypeTransaction = 'VENTE' | 'CESSION' | 'MUTATION' | 'DONATION' | 'HERITAGE';
export type StatutTransaction = 'EN_COURS' | 'VALIDEE' | 'REJETEE' | 'ANNULEE';
export type TypeDocument =
  | 'TITRE_FONCIER' | 'PERMIS' | 'CONTRAT_BAIL'
  | 'ACTE_VENTE' | 'ACTE_DONATION' | 'ACTE_HERITAGE' | 'ACTE_CESSION'
  | 'PLAN_CADASTRAL' | 'AUTRE';
export type StatutCompte = 'ACTIF' | 'INACTIF' | 'SUSPENDU';

export interface Option<T extends string = string> {
  value: T;
  label: string;
}

export const TYPES_TERRAIN: Option<TypeTerrain>[] = [
  { value: 'RESIDENTIEL', label: 'Résidentiel' },
  { value: 'COMMERCIAL', label: 'Commercial' },
  { value: 'AGRICOLE', label: 'Agricole' },
  { value: 'INDUSTRIEL', label: 'Industriel' },
];

export const STATUTS_JURIDIQUES: Option<StatutJuridique>[] = [
  { value: 'TITRE_FONCIER', label: 'Titre foncier' },
  { value: 'PERMIS_OCCUPER', label: "Permis d'occuper" },
  { value: 'BAIL', label: 'Bail' },
  { value: 'LITIGE', label: 'Litige' },
  { value: 'NON_SECURISE', label: 'Non sécurisé' },
];

export const TYPES_TRANSACTION: Option<TypeTransaction>[] = [
  { value: 'VENTE', label: 'Vente' },
  { value: 'CESSION', label: 'Cession' },
  { value: 'MUTATION', label: 'Mutation' },
  { value: 'DONATION', label: 'Donation' },
  { value: 'HERITAGE', label: 'Héritage' },
];

export const STATUTS_TRANSACTION: Option<StatutTransaction>[] = [
  { value: 'EN_COURS', label: 'En cours' },
  { value: 'VALIDEE', label: 'Validée' },
  { value: 'REJETEE', label: 'Rejetée' },
  { value: 'ANNULEE', label: 'Annulée' },
];

export const TYPES_DOCUMENT: Option<TypeDocument>[] = [
  { value: 'TITRE_FONCIER', label: 'Titre foncier' },
  { value: 'PERMIS', label: 'Permis' },
  { value: 'CONTRAT_BAIL', label: 'Contrat de bail' },
  { value: 'ACTE_VENTE', label: 'Acte de vente' },
  { value: 'ACTE_DONATION', label: 'Acte de donation' },
  { value: 'ACTE_HERITAGE', label: "Acte d'héritage" },
  { value: 'ACTE_CESSION', label: 'Acte de cession' },
  { value: 'PLAN_CADASTRAL', label: 'Plan cadastral' },
  { value: 'AUTRE', label: 'Autre' },
];

/** Type de document proposé selon le statut juridique du terrain. Les statuts absents n'ont pas de proposition. */
export const TYPE_DOCUMENT_PROPOSE: Partial<Record<StatutJuridique, TypeDocument>> = {
  TITRE_FONCIER: 'TITRE_FONCIER',
  PERMIS_OCCUPER: 'PERMIS',
  BAIL: 'CONTRAT_BAIL',
};

export const STATUTS_COMPTE: Option<StatutCompte>[] = [
  { value: 'ACTIF', label: 'Actif' },
  { value: 'INACTIF', label: 'Inactif' },
  { value: 'SUSPENDU', label: 'Suspendu' },
];

/** Libellés français de toutes les valeurs d'enum (les clés communes ont le même libellé). */
export const LIBELLES: Record<string, string> = Object.fromEntries(
  [
    ...TYPES_TERRAIN,
    ...STATUTS_JURIDIQUES,
    ...TYPES_TRANSACTION,
    ...STATUTS_TRANSACTION,
    ...TYPES_DOCUMENT,
    ...STATUTS_COMPTE,
  ].map((o) => [o.value, o.label]),
);

// ---------- Réponses ----------

export interface Utilisateur {
  idUtilisateur: number;
  nom: string;
  prenom: string;
  email: string;
  telephone: string | null;
  statutCompte: StatutCompte;
  dateCreation: string;
  nomRole: string | null;
}

export interface Role {
  idRole: number;
  nomRole: string;
  description: string | null;
}

export interface Proprietaire {
  idProprietaire: number;
  nom: string;
  prenom: string;
  numeroIdentite: string;
  telephone: string | null;
  adresse: string | null;
  email: string | null;
}

export interface Terrain {
  idTerrain: number;
  numeroParcelle: string;
  superficie: number;
  localisation: string;
  typeTerrain: TypeTerrain;
  statutJuridique: StatutJuridique;
  dateEnregistrement: string;
  observation: string | null;
  nomProprietaire: string | null;
  prenomProprietaire: string | null;
  idProprietaire: number | null;
  latitude: number | null;
  longitude: number | null;
}

export interface Transaction {
  idTransaction: number;
  typeTransaction: TypeTransaction;
  dateTransaction: string;
  statut: StatutTransaction;
  observation: string | null;
  idProprietaire: number;
  nomProprietaire: string | null;
  prenomProprietaire: string | null;
  idTerrain: number;
  numeroParcelle: string | null;
}

export interface Document {
  idDocument: number;
  nomDocument: string;
  typeDocument: TypeDocument;
  dateAjout: string;
  cheminFichier: string | null;
  description: string | null;
  idTerrain: number;
  numeroParcelle: string | null;
  idProprietaire: number;
  nomProprietaire: string | null;
  prenomProprietaire: string | null;
}

export interface JournalActivite {
  idJournal: number;
  action: string;
  dateHeure: string;
  description: string | null;
  idUtilisateur: number;
  nomUtilisateur: string | null;
  prenomUtilisateur: string | null;
}

// ---------- Requêtes ----------

export interface UtilisateurRequest {
  nom: string;
  prenom: string;
  email: string;
  telephone: string | null;
  motDePasse: string;
  idRole: number | null;
}

export interface RoleRequest {
  nomRole: string;
  description: string | null;
}

export interface ProprietaireRequest {
  nom: string;
  prenom: string;
  numeroIdentite: string;
  telephone: string | null;
  adresse: string | null;
  email: string | null;
}

export interface TerrainRequest {
  numeroParcelle: string;
  superficie: number;
  localisation: string;
  typeTerrain: TypeTerrain;
  statutJuridique: StatutJuridique;
  observation: string | null;
  idProprietaire: number;
  latitude: number | null;
  longitude: number | null;
}

/** Le propriétaire n'est volontairement pas modifiable (passe par une transaction). */
export type TerrainUpdateRequest = Omit<TerrainRequest, 'idProprietaire'>;

export interface TransactionRequest {
  typeTransaction: TypeTransaction;
  observation: string | null;
  idProprietaire: number;
  idTerrain: number;
}

export interface DocumentRequest {
  nomDocument: string;
  typeDocument: TypeDocument;
  cheminFichier: string | null;
  description: string | null;
  idTerrain: number;
  idProprietaire: number;
}

