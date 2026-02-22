// src/app/services/type-conge.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { TypeConge, TypeCongeRequest, TypeCongeResponse } from '../models/type-conge.model';

@Injectable({
  providedIn: 'root'
})
export class TypeCongeService {
  private readonly API_URL = 'http://localhost:8080/api/v1/types-conges';

  constructor(private http: HttpClient) {}

  getAll(): Observable<TypeCongeResponse[]> {
    return this.http.get<TypeCongeResponse[]>(this.API_URL);
  }

  getById(id: number): Observable<TypeCongeResponse> {
    return this.http.get<TypeCongeResponse>(`${this.API_URL}/${id}`);
  }

  getActifs(): Observable<TypeCongeResponse[]> {
    return this.http.get<TypeCongeResponse[]>(`${this.API_URL}/actifs`);
  }

  create(typeConge: TypeCongeRequest): Observable<TypeCongeResponse> {
    return this.http.post<TypeCongeResponse>(this.API_URL, typeConge);
  }

  update(id: number, typeConge: TypeCongeRequest): Observable<TypeCongeResponse> {
    return this.http.put<TypeCongeResponse>(`${this.API_URL}/${id}`, typeConge);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.API_URL}/${id}`);
  }

  toggleActif(id: number): Observable<TypeCongeResponse> {
    return this.http.patch<TypeCongeResponse>(`${this.API_URL}/${id}/toggle-actif`, {});
  }
}