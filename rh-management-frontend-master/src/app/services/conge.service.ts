// src/app/services/conge.service.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { 
  Conge, 
  CongeRequest, 
  CongeResponse, 
  CongeValidationRequest,
  CongeCalendrierEvent 
} from '../models/conge.model';

@Injectable({
  providedIn: 'root'
})
export class CongeService {
  private readonly API_URL = 'http://localhost:8081/conges';

  constructor(private http: HttpClient) {}

  // CRUD Employé
  getMesConges(employeId: number): Observable<CongeResponse[]> {
    return this.http.get<CongeResponse[]>(`${this.API_URL}/mes-conges`, {
      params: { employeId: employeId.toString() }
    });
  }

  getById(id: number): Observable<CongeResponse> {
    return this.http.get<CongeResponse>(`${this.API_URL}/${id}`);
  }

  create(conge: CongeRequest): Observable<CongeResponse> {
    return this.http.post<CongeResponse>(this.API_URL, conge);
  }

  update(id: number, conge: CongeRequest): Observable<CongeResponse> {
    return this.http.put<CongeResponse>(`${this.API_URL}/${id}`, conge);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.API_URL}/${id}`);
  }

  // Workflow
  soumettre(id: number): Observable<CongeResponse> {
    return this.http.post<CongeResponse>(`${this.API_URL}/${id}/soumettre`, {});
  }

  validerN1(id: number, validation: CongeValidationRequest): Observable<CongeResponse> {
    return this.http.post<CongeResponse>(`${this.API_URL}/${id}/valider-n1`, validation);
  }

  validerRH(id: number, validation: CongeValidationRequest): Observable<CongeResponse> {
    return this.http.post<CongeResponse>(`${this.API_URL}/${id}/valider-rh`, validation);
  }

  annuler(id: number): Observable<CongeResponse> {
    return this.http.post<CongeResponse>(`${this.API_URL}/${id}/annuler`, {});
  }

  // Validation - Interfaces N+1 et RH
  getEnAttenteN1(managerId: number): Observable<CongeResponse[]> {
    return this.http.get<CongeResponse[]>(`${this.API_URL}/en-attente-n1`, {
      params: { managerId: managerId.toString() }
    });
  }

  getEnAttenteRH(): Observable<CongeResponse[]> {
    return this.http.get<CongeResponse[]>(`${this.API_URL}/en-attente-rh`);
  }

  // Calendrier
  getCalendrier(debut: string, fin: string): Observable<CongeCalendrierEvent[]> {
    const params = new HttpParams()
      .set('debut', debut)
      .set('fin', fin);
    return this.http.get<CongeCalendrierEvent[]>(`${this.API_URL}/calendrier`, { params });
  }

  // Upload justificatif
  uploadJustificatif(id: number, file: File): Observable<CongeResponse> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<CongeResponse>(`${this.API_URL}/${id}/justificatif`, formData);
  }

  downloadJustificatif(id: number): Observable<Blob> {
    return this.http.get(`${this.API_URL}/${id}/justificatif/download`, {
      responseType: 'blob'
    });
  }
}