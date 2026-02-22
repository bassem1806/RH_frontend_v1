import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { SousDirectionRequest, SousDirectionResponse, SousDirectionDropdown } from '../models/sous-direction.model';

@Injectable({
  providedIn: 'root'
})
export class SousDirectionService {
  
  private readonly API_URL = 'http://localhost:8081/sous-directions';

  constructor(private http: HttpClient) {}

  // CRUD
  getAll(): Observable<SousDirectionResponse[]> {
    return this.http.get<SousDirectionResponse[]>(this.API_URL);
  }

  getById(id: number): Observable<SousDirectionResponse> {
    return this.http.get<SousDirectionResponse>(`${this.API_URL}/${id}`);
  }

  create(request: SousDirectionRequest): Observable<SousDirectionResponse> {
    return this.http.post<SousDirectionResponse>(this.API_URL, request);
  }

  update(id: number, request: SousDirectionRequest): Observable<SousDirectionResponse> {
    return this.http.put<SousDirectionResponse>(`${this.API_URL}/${id}`, request);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.API_URL}/${id}`);
  }

  // Actions
  activer(id: number): Observable<SousDirectionResponse> {
    return this.http.patch<SousDirectionResponse>(`${this.API_URL}/${id}/activer`, {});
  }

  desactiver(id: number): Observable<SousDirectionResponse> {
    return this.http.patch<SousDirectionResponse>(`${this.API_URL}/${id}/desactiver`, {});
  }

  // Filtres hiérarchiques
  getByDirectionGenerale(dgId: number): Observable<SousDirectionResponse[]> {
    return this.http.get<SousDirectionResponse[]>(`${this.API_URL}/by-direction-generale/${dgId}`);
  }

  getByDirection(directionId: number): Observable<SousDirectionResponse[]> {
    return this.http.get<SousDirectionResponse[]>(`${this.API_URL}/by-direction/${directionId}`);
  }

  getByDirectionGeneraleDirect(dgId: number): Observable<SousDirectionResponse[]> {
    return this.http.get<SousDirectionResponse[]>(`${this.API_URL}/by-direction-generale-direct/${dgId}`);
  }

  // Dropdown
  getForDropdown(): Observable<SousDirectionDropdown[]> {
    return this.http.get<SousDirectionDropdown[]>(`${this.API_URL}/dropdown`);
  }

 getDropdownByDG(dgId: number): Observable<SousDirectionDropdown[]> {
  // Corriger l'URL pour matcher le backend
  return this.http.get<SousDirectionDropdown[]>(`${this.API_URL}/by-direction-generale/${dgId}`);
}

getDropdownByDirection(directionId: number): Observable<SousDirectionDropdown[]> {
  // Corriger l'URL pour matcher le backend  
  return this.http.get<SousDirectionDropdown[]>(`${this.API_URL}/by-direction/${directionId}`);
}
}