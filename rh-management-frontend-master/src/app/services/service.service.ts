import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ServiceRequest, ServiceResponse, ServiceDropdown } from '../models/service.model';

@Injectable({
  providedIn: 'root'
})
export class ServiceService {
  
  private readonly API_URL = 'http://localhost:8081/services';

  constructor(private http: HttpClient) {}

  getAll(): Observable<ServiceResponse[]> {
    return this.http.get<ServiceResponse[]>(this.API_URL);
  }

  getById(id: number): Observable<ServiceResponse> {
    return this.http.get<ServiceResponse>(`${this.API_URL}/${id}`);
  }

  create(request: ServiceRequest): Observable<ServiceResponse> {
    return this.http.post<ServiceResponse>(this.API_URL, request);
  }

  update(id: number, request: ServiceRequest): Observable<ServiceResponse> {
    return this.http.put<ServiceResponse>(`${this.API_URL}/${id}`, request);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.API_URL}/${id}`);
  }

  activer(id: number): Observable<ServiceResponse> {
    return this.http.patch<ServiceResponse>(`${this.API_URL}/${id}/activer`, {});
  }

  desactiver(id: number): Observable<ServiceResponse> {
    return this.http.patch<ServiceResponse>(`${this.API_URL}/${id}/desactiver`, {});
  }

  getByDirectionGenerale(dgId: number): Observable<ServiceResponse[]> {
    return this.http.get<ServiceResponse[]>(`${this.API_URL}/by-direction-generale/${dgId}`);
  }

  getByDirection(directionId: number): Observable<ServiceResponse[]> {
    return this.http.get<ServiceResponse[]>(`${this.API_URL}/by-direction/${directionId}`);
  }

  getBySousDirection(sousDirectionId: number): Observable<ServiceResponse[]> {
    return this.http.get<ServiceResponse[]>(`${this.API_URL}/by-sous-direction/${sousDirectionId}`);
  }

  getForDropdown(): Observable<ServiceDropdown[]> {
    return this.http.get<ServiceDropdown[]>(`${this.API_URL}/dropdown`);
  }

  getDropdownByDG(dgId: number): Observable<ServiceDropdown[]> {
    return this.http.get<ServiceDropdown[]>(`${this.API_URL}/dropdown/by-dg/${dgId}`);
  }

  getDropdownByDirection(directionId: number): Observable<ServiceDropdown[]> {
    return this.http.get<ServiceDropdown[]>(`${this.API_URL}/dropdown/by-direction/${directionId}`);
  }

  getDropdownBySousDirection(sousDirectionId: number): Observable<ServiceDropdown[]> {
    return this.http.get<ServiceDropdown[]>(`${this.API_URL}/dropdown/by-sous-direction/${sousDirectionId}`);
  }
}