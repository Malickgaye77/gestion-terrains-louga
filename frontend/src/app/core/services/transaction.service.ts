import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL } from '../config/api.config';
import { Transaction, TransactionRequest } from '../../shared/models/models';

@Injectable({ providedIn: 'root' })
export class TransactionService {
  private readonly http = inject(HttpClient);
  private readonly base = `${API_URL}/transactions`;

  lister(): Observable<Transaction[]> {
    return this.http.get<Transaction[]>(this.base);
  }
  trouver(id: number): Observable<Transaction> {
    return this.http.get<Transaction>(`${this.base}/${id}`);
  }
  listerParTerrain(idTerrain: number): Observable<Transaction[]> {
    return this.http.get<Transaction[]>(`${this.base}/terrain/${idTerrain}`);
  }
  listerParProprietaire(idProprietaire: number): Observable<Transaction[]> {
    return this.http.get<Transaction[]>(`${this.base}/proprietaire/${idProprietaire}`);
  }
  creer(r: TransactionRequest): Observable<Transaction> {
    return this.http.post<Transaction>(this.base, r);
  }
  /** Le changement de propriétaire est effectué par le backend lors de la validation. */
  valider(id: number): Observable<Transaction> {
    return this.http.patch<Transaction>(`${this.base}/${id}/valider`, null);
  }
  rejeter(id: number): Observable<Transaction> {
    return this.http.patch<Transaction>(`${this.base}/${id}/rejeter`, null);
  }
}
