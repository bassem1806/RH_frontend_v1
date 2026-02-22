import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { EmployeRequest, EmployeResponse, EmployeSimple, NiveauRattachementEmploye, Role } from '../models/employe.model';

@Injectable({
  providedIn: 'root'
})
export class EmployeService {
  
  private readonly API_URL = 'http://localhost:8081/employes';

  constructor(private http: HttpClient) {}

  // CRUD
  getAll(): Observable<EmployeResponse[]> {
    return this.http.get<EmployeResponse[]>(this.API_URL);
  }

  getById(id: number): Observable<EmployeResponse> {
    return this.http.get<EmployeResponse>(`${this.API_URL}/${id}`);
  }

  create(request: EmployeRequest): Observable<EmployeResponse> {
    return this.http.post<EmployeResponse>(this.API_URL, request);
  }

  update(id: number, request: EmployeRequest): Observable<EmployeResponse> {
    return this.http.put<EmployeResponse>(`${this.API_URL}/${id}`, request);
  }

  // Actions
  activer(id: number): Observable<void> {
    return this.http.patch<void>(`${this.API_URL}/${id}/activer`, {});
  }

  desactiver(id: number): Observable<void> {
    return this.http.patch<void>(`${this.API_URL}/${id}/desactiver`, {});
  }

  // Filtres hiérarchiques
  getByDirectionGenerale(dgId: number): Observable<EmployeSimple[]> {
    return this.http.get<EmployeSimple[]>(`${this.API_URL}/by-direction-generale/${dgId}`);
  }

  getByDirection(dirId: number): Observable<EmployeSimple[]> {
    return this.http.get<EmployeSimple[]>(`${this.API_URL}/by-direction/${dirId}`);
  }

  getBySousDirection(sdId: number): Observable<EmployeSimple[]> {
    return this.http.get<EmployeSimple[]>(`${this.API_URL}/by-sous-direction/${sdId}`);
  }

  getByService(serviceId: number): Observable<EmployeSimple[]> {
    return this.http.get<EmployeSimple[]>(`${this.API_URL}/by-service/${serviceId}`);
  }

  // Managers et hiérarchie
  getSubordonnes(managerId: number): Observable<EmployeSimple[]> {
    return this.http.get<EmployeSimple[]>(`${this.API_URL}/${managerId}/subordonnes`);
  }

  getChefsService(): Observable<EmployeSimple[]> {
    return this.http.get<EmployeSimple[]>(`${this.API_URL}/chefs-service`);
  }

  // Recherche
  search(query: string): Observable<EmployeSimple[]> {
    const params = new HttpParams().set('q', query);
    return this.http.get<EmployeSimple[]>(`${this.API_URL}/search`, { params });
  }

  // Vérifications unicité
  checkCinExists(cin: string): Observable<boolean> {
    return this.http.get<boolean>(`${this.API_URL}/verifier-cin`, {
      params: { cin }
    });
  }

  checkCnrpsExists(cnrps: string): Observable<boolean> {
    return this.http.get<boolean>(`${this.API_URL}/verifier-cnrps`, {
      params: { cnrps }
    });
  }

  // Upload photo - CORRIGÉ
uploadPhoto(file: File): Observable<{photoUrl: string}> {
  const formData = new FormData();
  formData.append('file', file);
  return this.http.post<{photoUrl: string}>(`${this.API_URL}/upload-photo`, formData);
}
  // ⭐ AJOUT : Méthode de suppression manquante
  supprimer(id: number): Observable<void> {
    return this.http.delete<void>(`${this.API_URL}/${id}`);
  }

}