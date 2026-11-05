import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL } from '../config/api.config';
import { Terrain, TerrainRequest, TerrainUpdateRequest } from '../../shared/models/models';

@Injectable({ providedIn: 'root' })
export class TerrainService {
  private readonly http = inject(HttpClient);
  private readonly base = `${API_URL}/terrains`;

  lister(): Observable<Terrain[]> {
    return this.http.get<Terrain[]>(this.base);
  }
  trouver(id: number): Observable<Terrain> {
    return this.http.get<Terrain>(`${this.base}/${id}`);
  }
  trouverParParcelle(numero: string): Observable<Terrain> {
    return this.http.get<Terrain>(`${this.base}/parcelle/${encodeURIComponent(numero)}`);
  }
  listerParProprietaire(idProprietaire: number): Observable<Terrain[]> {
    return this.http.get<Terrain[]>(`${this.base}/proprietaire/${idProprietaire}`);
  }
  creer(r: TerrainRequest): Observable<Terrain> {
    return this.http.post<Terrain>(this.base, r);
  }
  modifier(id: number, r: TerrainUpdateRequest): Observable<Terrain> {
    return this.http.put<Terrain>(`${this.base}/${id}`, r);
  }
  supprimer(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
