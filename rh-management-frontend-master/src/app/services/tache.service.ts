// src/app/services/tache.service.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { 
  Tache, 
  TacheRequest, 
  TacheResponse, 
  StatutTache,
  TacheCalendrierEvent 
} from '../models/tache.model';

@Injectable({
  providedIn: 'root'
})
export class TacheService {
  private readonly API_URL = 'http://localhost:8081/taches';

  constructor(private http: HttpClient) {}

  getAll(): Observable<TacheResponse[]> {
    return this.http.get<TacheResponse[]>(this.API_URL);
  }

  getById(id: number): Observable<TacheResponse> {
    return this.http.get<TacheResponse>(`${this.API_URL}/${id}`);
  }

  getMesTaches(employeId: number): Observable<TacheResponse[]> {
    return this.http.get<TacheResponse[]>(`${this.API_URL}/mes-taches`, {
      params: { employeId: employeId.toString() }
    });
  }

  getBySemaine(debut: string, fin: string): Observable<TacheResponse[]> {
    const params = new HttpParams()
      .set('debut', debut)
      .set('fin', fin);
    return this.http.get<TacheResponse[]>(`${this.API_URL}/semaine`, { params });
  }

  getByPeriode(debut: string, fin: string): Observable<TacheResponse[]> {
    const params = new HttpParams()
      .set('debut', debut)
      .set('fin', fin);
    return this.http.get<TacheResponse[]>(`${this.API_URL}/periode`, { params });
  }

  create(tache: TacheRequest, createurId: number): Observable<TacheResponse> {
    return this.http.post<TacheResponse>(this.API_URL, tache, {
      params: { createurId: createurId.toString() }
    });
  }

  update(id: number, tache: TacheRequest): Observable<TacheResponse> {
    return this.http.put<TacheResponse>(`${this.API_URL}/${id}`, tache);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.API_URL}/${id}`);
  }

  changerStatut(id: number, statut: StatutTache): Observable<TacheResponse> {
    return this.http.patch<TacheResponse>(`${this.API_URL}/${id}/statut`, null, {
      params: { statut }
    });
  }

  updateTauxCompletion(id: number, taux: number): Observable<TacheResponse> {
    return this.http.patch<TacheResponse>(`${this.API_URL}/${id}/avancement`, null, {
      params: { taux: taux.toString() }
    });
  }
}