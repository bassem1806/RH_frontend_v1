import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { DirectionRequest, DirectionResponse, DirectionDropdown } from '../models/direction.model';

@Injectable({
  providedIn: 'root'
})
export class DirectionService {
  
  private readonly API_URL = 'http://localhost:8081/directions';

  constructor(private http: HttpClient) {}

  // CRUD
  getAll(): Observable<DirectionResponse[]> {
    return this.http.get<DirectionResponse[]>(this.API_URL);
  }

  getById(id: number): Observable<DirectionResponse> {
    return this.http.get<DirectionResponse>(`${this.API_URL}/${id}`);
  }

  create(request: DirectionRequest): Observable<DirectionResponse> {
    return this.http.post<DirectionResponse>(this.API_URL, request);
  }

  update(id: number, request: DirectionRequest): Observable<DirectionResponse> {
    return this.http.put<DirectionResponse>(`${this.API_URL}/${id}`, request);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.API_URL}/${id}`);
  }

  // Actions
  activer(id: number): Observable<DirectionResponse> {
    return this.http.patch<DirectionResponse>(`${this.API_URL}/${id}/activer`, {});
  }

  desactiver(id: number): Observable<DirectionResponse> {
    return this.http.patch<DirectionResponse>(`${this.API_URL}/${id}/desactiver`, {});
  }

  // Filtres
  getByDirectionGenerale(dgId: number): Observable<DirectionResponse[]> {
    return this.http.get<DirectionResponse[]>(`${this.API_URL}/by-direction-generale/${dgId}`);
  }

  // Dropdown
  getForDropdown(): Observable<DirectionDropdown[]> {
    return this.http.get<DirectionDropdown[]>(`${this.API_URL}/dropdown`);
  }

getDropdownByDG(dgId: number): Observable<DirectionDropdown[]> {
  // Utiliser l'endpoint existant du backend
  return this.http.get<DirectionDropdown[]>(`${this.API_URL}/by-direction-generale/${dgId}`);
}
}