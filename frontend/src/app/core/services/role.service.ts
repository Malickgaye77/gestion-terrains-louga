import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL } from '../config/api.config';
import { Role, RoleRequest } from '../../shared/models/models';

@Injectable({ providedIn: 'root' })
export class RoleService {
  private readonly http = inject(HttpClient);
  private readonly base = `${API_URL}/roles`;

  lister(): Observable<Role[]> {
    return this.http.get<Role[]>(this.base);
  }
  trouver(id: number): Observable<Role> {
    return this.http.get<Role>(`${this.base}/${id}`);
  }
  creer(r: RoleRequest): Observable<Role> {
    return this.http.post<Role>(this.base, r);
  }
  modifier(id: number, r: RoleRequest): Observable<Role> {
    return this.http.put<Role>(`${this.base}/${id}`, r);
  }
  supprimer(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
