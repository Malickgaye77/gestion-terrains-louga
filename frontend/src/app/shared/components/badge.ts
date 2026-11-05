import { Component, computed, input } from '@angular/core';
import { LIBELLES } from '../models/models';

const COULEURS: Record<string, string> = {
  // statuts de transaction
  EN_COURS: 'orange', VALIDEE: 'vert', REJETEE: 'rouge', ANNULEE: 'gris',
  // statuts de compte
  ACTIF: 'vert', INACTIF: 'gris', SUSPENDU: 'rouge',
  // statuts juridiques
  TITRE_FONCIER: 'vert', PERMIS_OCCUPER: 'bleu', BAIL: 'bleu', LITIGE: 'rouge', NON_SECURISE: 'orange',
};

/** Affiche une valeur d'enum du backend sous forme de badge coloré avec son libellé français. */
@Component({
  selector: 'app-badge',
  template: `<span class="badge" [class]="classe()">{{ texte() }}</span>`,
})
export class BadgeComponent {
  readonly valeur = input<string | null | undefined>();
  readonly couleur = input<string | null>(null);
  readonly libelle = input<string | null>(null);

  protected readonly texte = computed(() => this.libelle() ?? LIBELLES[this.valeur() ?? ''] ?? this.valeur() ?? '—');
  protected readonly classe = computed(() => 'badge-' + (this.couleur() ?? COULEURS[this.valeur() ?? ''] ?? 'nuit'));
}
