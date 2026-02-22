// src/app/services/jour-ferie.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { JourFerie, JourFerieRequest, JourFerieResponse } from '../models/jour-ferie.model';

@Injectable({
  providedIn: 'root'
})
export class JourFerieService {
  private readonly API_URL = 'http://localhost:8081/jours-feries';

  constructor(private http: HttpClient) {}

  getAll(): Observable<JourFerieResponse[]> {
    return this.http.get<JourFerieResponse[]>(this.API_URL);
  }

  getById(id: number): Observable<JourFerieResponse> {
    return this.http.get<JourFerieResponse>(`${this.API_URL}/${id}`);
  }

  getByAnnee(annee: number): Observable<JourFerieResponse[]> {
    return this.http.get<JourFerieResponse[]>(`${this.API_URL}/annee/${annee}`);
  }

  create(jourFerie: JourFerieRequest): Observable<JourFerieResponse> {
    return this.http.post<JourFerieResponse>(this.API_URL, jourFerie);
  }

  update(id: number, jourFerie: JourFerieRequest): Observable<JourFerieResponse> {
    return this.http.put<JourFerieResponse>(`${this.API_URL}/${id}`, jourFerie);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.API_URL}/${id}`);
  }

  genererWeekends(annee: number): Observable<JourFerieResponse[]> {
    return this.http.post<JourFerieResponse[]>(`${this.API_URL}/generer-weekends/${annee}`, {});
  }

  initialiserFixes(annee: number): Observable<JourFerieResponse[]> {
    return this.http.post<JourFerieResponse[]>(`${this.API_URL}/initialiser-fixes/${annee}`, {});
  }

  initialiserAnnee(annee: number): Observable<JourFerieResponse[]> {
    return this.http.post<JourFerieResponse[]>(`${this.API_URL}/initialiser/${annee}`, {});
  }
}