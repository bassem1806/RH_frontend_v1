// src/app/services/notification.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Notification, NotificationConfig } from '../models/notification.model';

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private readonly API_URL = 'http://localhost:8081/notifications';

  constructor(private http: HttpClient) {}

  getNonLues(employeId: number): Observable<Notification[]> {
    return this.http.get<Notification[]>(`${this.API_URL}/non-lues`, {
      params: { employeId: employeId.toString() }
    });
  }

  getToutes(employeId: number): Observable<Notification[]> {
   return this.http.get<Notification[]>(`${this.API_URL}/toutes`, {
      params: { employeId: employeId.toString() }
    });
  }

  compterNonLues(employeId: number): Observable<number> {
    return this.http.get<number>(`${this.API_URL}/compter-non-lues`, {
      params: { employeId: employeId.toString() }
    });
  }

  marquerLue(id: number, employeId: number): Observable<Notification> {
    return this.http.patch<Notification>(`${this.API_URL}/${id}/lire`, null, {
      params: { employeId: employeId.toString() }
    });
  }

  marquerToutLue(employeId: number): Observable<number> {
    return this.http.patch<number>(`${this.API_URL}/tout-lire`, null, {
      params: { employeId: employeId.toString() }
    });
  }

  archiver(id: number, employeId: number): Observable<Notification> {
    return this.http.patch<Notification>(`${this.API_URL}/${id}/archiver`, null, {
      params: { employeId: employeId.toString() }
    });
  }

  // Configuration
  getConfig(employeId: number): Observable<NotificationConfig> {
    return this.http.get<NotificationConfig>(`${this.API_URL}/config`, {
      params: { employeId: employeId.toString() }
    });
  }

  updateConfig(employeId: number, config: NotificationConfig): Observable<NotificationConfig> {
    return this.http.put<NotificationConfig>(`${this.API_URL}/config`, config, {
      params: { employeId: employeId.toString() }
    });
  }
}