import { Component, ElementRef, OnDestroy, afterNextRender, effect, input, output, viewChild } from '@angular/core';
import * as L from 'leaflet';

/** Centre de la carte par défaut : Louga. */
export const CENTRE_LOUGA: L.LatLngExpression = [15.6167, -16.2167];
export const URL_TUILES = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
export const ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';

const arrondir = (v: number): number => Math.round(v * 1e6) / 1e6;

@Component({
  selector: 'app-selecteur-position',
  template: `<div #carte class="carte-leaflet"></div>`,
  styles: [`
    :host { display: block; }
    .carte-leaflet { height: 280px; width: 100%; border-radius: 8px; border: 1px solid #d0d5dd; z-index: 0; }
  `],
})
export class SelecteurPositionComponent implements OnDestroy {
  readonly latitude = input<number | null>(null);
  readonly longitude = input<number | null>(null);
  /** En lecture seule, un clic sur la carte ne change pas la position. */
  readonly lecture = input(false);
  readonly positionChange = output<{ latitude: number; longitude: number }>();

  private readonly conteneur = viewChild.required<ElementRef<HTMLDivElement>>('carte');
  private carte: L.Map | null = null;
  private repere: L.CircleMarker | null = null;

  constructor() {
    afterNextRender(() => {
      const c = L.map(this.conteneur().nativeElement).setView(CENTRE_LOUGA, 13);
      L.tileLayer(URL_TUILES, { maxZoom: 19, attribution: ATTRIBUTION }).addTo(c);
      c.on('click', (e: L.LeafletMouseEvent) => {
        if (this.lecture()) return;
        const latitude = arrondir(e.latlng.lat);
        const longitude = arrondir(e.latlng.lng);
        this.placer(latitude, longitude);
        this.positionChange.emit({ latitude, longitude });
      });
      this.carte = c;
      // La carte peut être créée dans une fenêtre modale encore en cours d'affichage.
      setTimeout(() => c.invalidateSize(), 0);
      this.synchroniser();
    });
    effect(() => {
      this.latitude();
      this.longitude();
      this.synchroniser();
    });
  }

  private synchroniser(): void {
    if (!this.carte) return;
    const lat = this.latitude();
    const lng = this.longitude();
    if (lat == null || lng == null) {
      this.repere?.remove();
      this.repere = null;
      return;
    }
    this.placer(lat, lng);
    this.carte.setView([lat, lng], Math.max(this.carte.getZoom(), 15));
  }

  private placer(lat: number, lng: number): void {
    if (!this.carte) return;
    if (this.repere) {
      this.repere.setLatLng([lat, lng]);
    } else {
      this.repere = L.circleMarker([lat, lng], {
        radius: 9, color: '#ffffff', weight: 2, fillColor: '#dc2626', fillOpacity: 0.95,
      }).addTo(this.carte);
    }
  }

  ngOnDestroy(): void {
    this.carte?.remove();
    this.carte = null;
  }
}
