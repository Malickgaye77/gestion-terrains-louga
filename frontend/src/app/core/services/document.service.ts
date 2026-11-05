import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL } from '../config/api.config';
import { Document, DocumentRequest } from '../../shared/models/models';

/**
 * Le backend gère uniquement les métadonnées et le chemin du fichier (`cheminFichier`).
 * Le dépôt/téléchargement réel de fichiers n'existe pas encore : les méthodes
 * `televerser` / `telecharger` seront à ajouter ici lorsque les routes seront disponibles.
 */
@Injectable({ providedIn: 'root' })
export class DocumentService {
  private readonly http = inject(HttpClient);
  private readonly base = `${API_URL}/documents`;

  lister(): Observable<Document[]> {
    return this.http.get<Document[]>(this.base);
  }
  trouver(id: number): Observable<Document> {
    return this.http.get<Document>(`${this.base}/${id}`);
  }
  listerParTerrain(idTerrain: number): Observable<Document[]> {
    return this.http.get<Document[]>(`${this.base}/terrain/${idTerrain}`);
  }
  listerParProprietaire(idProprietaire: number): Observable<Document[]> {
    return this.http.get<Document[]>(`${this.base}/proprietaire/${idProprietaire}`);
  }
  creer(r: DocumentRequest): Observable<Document> {
    return this.http.post<Document>(this.base, r);
  }
  supprimer(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
