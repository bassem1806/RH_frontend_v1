import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { GradeRequest, GradeResponse, GradeDropdown, TypeGrade } from '../models/grade.model';

@Injectable({
  providedIn: 'root'
})
export class GradeService {
  
  private readonly API_URL = 'http://localhost:8081/grades';


  constructor(private http: HttpClient) {}

  // CRUD
  getAll(): Observable<GradeResponse[]> {
    return this.http.get<GradeResponse[]>(this.API_URL);
  }

  getById(id: number): Observable<GradeResponse> {
    return this.http.get<GradeResponse>(`${this.API_URL}/${id}`);
  }

  create(request: GradeRequest): Observable<GradeResponse> {
    return this.http.post<GradeResponse>(this.API_URL, request);
  }

  update(id: number, request: GradeRequest): Observable<GradeResponse> {
    return this.http.put<GradeResponse>(`${this.API_URL}/${id}`, request);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.API_URL}/${id}`);
  }

  // Actions
  activer(id: number): Observable<void> {
    return this.http.patch<void>(`${this.API_URL}/${id}/activer`, {});
  }

  desactiver(id: number): Observable<void> {
    return this.http.patch<void>(`${this.API_URL}/${id}/desactiver`, {});
  }

  // Dropdowns
  getForDropdown(): Observable<GradeDropdown[]> {
    return this.http.get<GradeDropdown[]>(`${this.API_URL}/dropdown`);
  }

  getByTypeGrade(typeGrade: TypeGrade): Observable<GradeDropdown[]> {
    return this.http.get<GradeDropdown[]>(`${this.API_URL}/by-type/${typeGrade}`);
  }
  
  // AJOUTER CETTE MÉTHODE :
  toggleActif(id: number): Observable<GradeResponse> {
    return this.http.patch<GradeResponse>(`${this.API_URL}/${id}/toggle-actif`, {});
  }
}