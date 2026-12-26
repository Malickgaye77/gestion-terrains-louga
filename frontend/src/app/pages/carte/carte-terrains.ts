import { Component, ElementRef, OnDestroy, OnInit, afterNextRender, effect, inject, signal, viewChild } from '@angular/core';
import * as L from 'leaflet';
import { messageErreur } from '../../core/services/api.util';
import { TerrainService } from '../../core/services/terrain.service';
import { LIBELLES, StatutJuridique, Terrain } from '../../shared/models/models';
import { ATTRIBUTION, CENTRE_LOUGA, URL_TUILES } from '../../shared/components/selecteur-position';

const COULEURS: Record<StatutJuridique, string> = {
  TITRE_FONCIER: '#15803d',
  PERMIS_OCCUPER: '#2563eb',
  BAIL: '#7c3aed',
  LITIGE: '#dc2626',
  NON_SECURISE: '#d97706',
};

@Component({
  selector: 'app-carte-terrains',
  template: `
    <div class="page-entete">
      <div>
        <h2>Carte des terrains</h2>
        <p>Localisation des parcelles de la commune, selon leur statut juridique.</p>
      </div>
    </div>
    <div class="carte">
      @if (chargement()) {
        <div class="etat-chargement"><span class="spinner"></span> Chargement des terrains…</div>
      } @else if (erreur()) {
        <div class="etat-erreur">{{ erreur() }}</div>
      } @else {
        <p class="aide">{{ localises() }} terrain(s) localisé(s) sur {{ total() }}.</p>
      }
      <div #carte class="carte-leaflet"></div>
      <div class="legende">
        @for (l of legende; track l.statut) {
          <span class="legende-item"><span class="puce" [style.background]="l.couleur"></span>{{ l.libelle }}</span>
        }
      </div>
    </div>
  `,
  styles: [`
    .carte-leaflet { height: 560px; width: 100%; border-radius: 8px; border: 1px solid #d0d5dd; z-index: 0; }
    .legende { display: flex; flex-wrap: wrap; gap: 16px; margin-top: 12px; font-size: 13px; }
    .legende-item { display: inline-flex; align-items: center; gap: 6px; }
    .puce { width: 12px; height: 12px; border-radius: 50%; display: inline-block; }
  `],
})
export class CarteTerrainsComponent implements OnInit, OnDestroy {
  private readonly service = inject(TerrainService);
  private readonly conteneur = viewChild.required<ElementRef<HTMLDivElement>>('carte');

  protected readonly chargement = signal(true);
  protected readonly erreur = signal<string | null>(null);
  protected readonly total = signal(0);
  protected readonly localises = signal(0);
  protected readonly legende = (Object.keys(COULEURS) as StatutJuridique[]).map((s) => ({
    statut: s, couleur: COULEURS[s], libelle: LIBELLES[s] ?? s,
  }));

  private readonly terrains = signal<Terrain[]>([]);
  private readonly carteprete = signal(false);
  private carte: L.Map | null = null;
  private calque: L.LayerGroup | null = null;

  constructor() {
    afterNextRender(() => {
      const c = L.map(this.conteneur().nativeElement).setView(CENTRE_LOUGA, 13);
      L.tileLayer(URL_TUILES, { maxZoom: 19, attribution: ATTRIBUTION }).addTo(c);
      this.calque = L.layerGroup().addTo(c);
      this.carte = c;
      this.carteprete.set(true);
    });
    effect(() => {
      const liste = this.terrains();
      if (this.carteprete()) this.dessiner(liste);
    });
  }

  ngOnInit(): void {
    this.service.lister().subscribe({
      next: (l) => { this.terrains.set(l); this.chargement.set(false); },
      error: (e) => { this.erreur.set(messageErreur(e)); this.chargement.set(false); },
    });
  }

  private dessiner(liste: Terrain[]): void {
    if (!this.carte || !this.calque) return;
    this.calque.clearLayers();
    const points: L.LatLngTuple[] = [];
    for (const t of liste) {
      if (t.latitude == null || t.longitude == null) continue;
      const point: L.LatLngTuple = [t.latitude, t.longitude];
      points.push(point);
      L.circleMarker(point, {
        radius: 9, color: '#ffffff', weight: 2, fillColor: COULEURS[t.statutJuridique], fillOpacity: 0.95,
      }).bindPopup(this.fiche(t)).addTo(this.calque);
    }
    this.total.set(liste.length);
    this.localises.set(points.length);
    if (points.length > 0) {
      this.carte.fitBounds(L.latLngBounds(points), { padding: [40, 40], maxZoom: 16 });
    }
  }

  /** Contenu de l'info-bulle construit avec textContent : aucune donnée n'est interprétée comme du HTML. */
  private fiche(t: Terrain): HTMLElement {
    const bloc = document.createElement('div');
    const ligne = (texte: string, gras = false): void => {
      const el = document.createElement(gras ? 'strong' : 'div');
      el.textContent = texte;
      bloc.appendChild(el);
      if (gras) bloc.appendChild(document.createElement('br'));
    };
    ligne(t.numeroParcelle, true);
    ligne(t.localisation);
    ligne(LIBELLES[t.statutJuridique] ?? t.statutJuridique);
    ligne(`${t.prenomProprietaire ?? ''} ${t.nomProprietaire ?? ''}`.trim());
    return bloc;
  }

  ngOnDestroy(): void {
    this.carte?.remove();
    this.carte = null;
  }
}
