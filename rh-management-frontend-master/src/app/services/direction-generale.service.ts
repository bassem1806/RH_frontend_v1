import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { 
  DirectionGeneraleRequest, 
  DirectionGeneraleResponse, 
  DirectionGeneraleDropdown 
} from '../models/direction-generale.model';

@Injectable({
  providedIn: 'root'
})
export class DirectionGeneraleService {
  
  private readonly API_URL = 'http://localhost:8081/api/directions-generales';

  constructor(private http: HttpClient) {}

  // ==================== CRUD ====================
  
  /** Récupérer toutes les DG */
  getAll(): Observable<DirectionGeneraleResponse[]> {
    return this.http.get<DirectionGeneraleResponse[]>(this.API_URL);
  }

  /** Récupérer une DG par ID */
  getById(id: number): Observable<DirectionGeneraleResponse> {
    return this.http.get<DirectionGeneraleResponse>(`${this.API_URL}/${id}`);
  }

  /** Créer une nouvelle DG */
  create(request: DirectionGeneraleRequest): Observable<DirectionGeneraleResponse> {
    return this.http.post<DirectionGeneraleResponse>(this.API_URL, request);
  }

  /** Modifier une DG */
  update(id: number, request: DirectionGeneraleRequest): Observable<DirectionGeneraleResponse> {
    return this.http.put<DirectionGeneraleResponse>(`${this.API_URL}/${id}`, request);
  }

  /** Supprimer une DG */
  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.API_URL}/${id}`);
  }

  // ==================== Actions ====================

  /** Activer une DG */
  activer(id: number): Observable<DirectionGeneraleResponse> {
    return this.http.patch<DirectionGeneraleResponse>(`${this.API_URL}/${id}/activer`, {});
  }

  /** Désactiver une DG */
  desactiver(id: number): Observable<DirectionGeneraleResponse> {
    return this.http.patch<DirectionGeneraleResponse>(`${this.API_URL}/${id}/desactiver`, {});
  }

  // ==================== Dropdowns ====================

  /** Récupérer pour dropdown (cascading) */
  getForDropdown(): Observable<DirectionGeneraleDropdown[]> {
    return this.http.get<DirectionGeneraleDropdown[]>(`${this.API_URL}/dropdown`);
  }
}