import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL } from '../config/api.config';
import { JournalActivite } from '../../shared/models/models';

@Injectable({ providedIn: 'root' })
export class JournalService {
  private readonly http = inject(HttpClient);
  private readonly base = `${API_URL}/journal`;

  lister(): Observable<JournalActivite[]> {
    return this.http.get<JournalActivite[]>(this.base);
  }
  listerParUtilisateur(idUtilisateur: number): Observable<JournalActivite[]> {
    return this.http.get<JournalActivite[]>(`${this.base}/utilisateur/${idUtilisateur}`);
  }
}
