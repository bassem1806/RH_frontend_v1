import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, forkJoin, map } from 'rxjs';
import { 
  CalendrierEvenement, 
  CalendrierFiltres, 
  CalendrierResponse,
  TypeEvenementCalendrier,
  StatutEvenementCalendrier,
  CouleurEvenement
} from '../models/calendrier.model';
import { CongeResponse } from '../models/conge.model';
import { TacheResponse } from '../models/tache.model';

@Injectable({
  providedIn: 'root'
})
export class CalendrierService {
  private apiUrl = 'http://localhost:8081';

  constructor(private http: HttpClient) {}

  /**
   * Récupère tous les événements pour le calendrier (congés + tâches)
   */
  getEvenements(filtres: CalendrierFiltres): Observable<CalendrierResponse> {
    // Appels parallèles aux deux APIs
    return forkJoin({
      conges: this.getCongesForCalendrier(filtres),
      taches: this.getTachesForCalendrier(filtres)
    }).pipe(
      map(({ conges, taches }) => {
        const evenements: CalendrierEvenement[] = [
          ...this.convertirCongesEnEvenements(conges),
          ...this.convertirTachesEnEvenements(taches)
        ];

        return {
          evenements,
          totalConges: conges.length,
          totalTaches: taches.length,
          totalReunions: taches.filter(t => t.type === 'REUNION').length
        };
      })
    );
  }

  /**
   * Récupère les congés pour la période
   */
private getCongesForCalendrier(filtres: CalendrierFiltres): Observable<CongeResponse[]> {
  const debut = `${filtres.dateDebut}T00:00:00`;
  const fin = `${filtres.dateFin}T23:59:59`;
  
  let params = new HttpParams()
    .set('debut', debut)
    .set('fin', fin);

  if (filtres.employeId) {
    params = params.set('employeId', filtres.employeId.toString());
  }

  return this.http.get<CongeResponse[]>(`${this.apiUrl}/conges/calendrier`, { params });
}

  /**
   * Récupère les tâches pour la période
   */
/**
 * Récupère les tâches pour la période
 */
private getTachesForCalendrier(filtres: CalendrierFiltres): Observable<TacheResponse[]> {
  // Format ISO 8601 complet : 2026-02-22T00:00:00
  const debut = `${filtres.dateDebut}T00:00:00`;
  const fin = `${filtres.dateFin}T23:59:59`;
  
  let params = new HttpParams()
    .set('debut', debut)
    .set('fin', fin);

  if (filtres.employeId) {
    params = params.set('employeId', filtres.employeId.toString());
  }

  return this.http.get<TacheResponse[]>(`${this.apiUrl}/taches/periode`, { params });
}


  /**
   * Convertit les congés en événements FullCalendar
   */
  private convertirCongesEnEvenements(conges: CongeResponse[]): CalendrierEvenement[] {
    return conges.flatMap(conge => 
      // Un congé peut avoir plusieurs périodes (max 3 pour annuel)
      conge.periodes?.map((periode, index) => ({
        id: `conge-${conge.id}-${index}`,
        title: `${conge.employeNom} - ${conge.typeCongeLibelle}`,
        start: periode.dateDebut,
        end: periode.dateFin,
        allDay: true,
        
        type: TypeEvenementCalendrier.CONGE,
        statut: this.mapStatutConge(conge.statut),
        
        employeId: conge.employeId,
        employeNom: conge.employeNom,
        description: conge.motif || '',
        
        couleur: this.getCouleurConge(conge.statut),
        
        extendedProps: {
          type: TypeEvenementCalendrier.CONGE,
          statut: this.mapStatutConge(conge.statut),
          employeId: conge.employeId,
          employeNom: conge.employeNom,
          description: conge.motif,
          nombreJours: periode.nombreJours
        }
      })) || []
    );
  }

  /**
   * Convertit les tâches en événements FullCalendar
   */
  private convertirTachesEnEvenements(taches: TacheResponse[]): CalendrierEvenement[] {
    return taches.map(tache => ({
      id: `tache-${tache.id}`,
      title: tache.titre,
      start: tache.dateDebut,
      end: tache.dateFin,
      allDay: tache.touteLaJournee,
      
      type: this.mapTypeTache(tache.type),
      statut: this.mapStatutTache(tache.statut),
      
      employeId: tache.createurId,
      employeNom: tache.createurNom,
      description: tache.description,
      lieu: tache.lieu,
      
      couleur: this.getCouleurTache(tache),
      
      extendedProps: {
        type: this.mapTypeTache(tache.type),
        statut: this.mapStatutTache(tache.statut),
        employeId: tache.createurId,
        employeNom: tache.createurNom,
        description: tache.description,
        lieu: tache.lieu,
        priorite: tache.priorite,
        tauxCompletion: tache.tauxCompletion
      }
    }));
  }

  // ===== MAPPERS =====

  private mapStatutConge(statut: string): StatutEvenementCalendrier {
    const mapping: Record<string, StatutEvenementCalendrier> = {
      'BROUILLON': StatutEvenementCalendrier.BROUILLON,
      'EN_ATTENTE_N1': StatutEvenementCalendrier.EN_ATTENTE,
      'EN_ATTENTE_RH': StatutEvenementCalendrier.EN_ATTENTE,
      'APPROUVE': StatutEvenementCalendrier.APPROUVE,
      'REFUSE_N1': StatutEvenementCalendrier.REFUSE,
      'REFUSE_RH': StatutEvenementCalendrier.REFUSE,
      'ANNULE': StatutEvenementCalendrier.REFUSE
    };
    return mapping[statut] || StatutEvenementCalendrier.EN_ATTENTE;
  }

  private mapTypeTache(type: string): TypeEvenementCalendrier {
    const mapping: Record<string, TypeEvenementCalendrier> = {
      'REUNION': TypeEvenementCalendrier.REUNION,
      'FORMATION': TypeEvenementCalendrier.FORMATION,
      'DEPLACEMENT': TypeEvenementCalendrier.DEPLACEMENT,
      'TACHE_ADMIN': TypeEvenementCalendrier.TACHE,
      'PROJET': TypeEvenementCalendrier.TACHE,
      'ENTRETIEN': TypeEvenementCalendrier.TACHE,
      'AUDIT': TypeEvenementCalendrier.TACHE
    };
    return mapping[type] || TypeEvenementCalendrier.TACHE;
  }

  private mapStatutTache(statut: string): StatutEvenementCalendrier {
    const mapping: Record<string, StatutEvenementCalendrier> = {
      'A_FAIRE': StatutEvenementCalendrier.A_FAIRE,
      'EN_COURS': StatutEvenementCalendrier.EN_COURS,
      'TERMINEE': StatutEvenementCalendrier.TERMINE,
      'ANNULEE': StatutEvenementCalendrier.REFUSE
    };
    return mapping[statut] || StatutEvenementCalendrier.A_FAIRE;
  }

  // ===== COULEURS =====

  private getCouleurConge(statut: string): string {
    switch (statut) {
      case 'APPROUVE': return CouleurEvenement.CONGE_APPROUVE;
      case 'EN_ATTENTE_N1':
      case 'EN_ATTENTE_RH': return CouleurEvenement.CONGE_EN_ATTENTE;
      case 'REFUSE_N1':
      case 'REFUSE_RH': return CouleurEvenement.CONGE_REFUSE;
      default: return CouleurEvenement.CONGE_EN_ATTENTE;
    }
  }

  private getCouleurTache(tache: TacheResponse): string {
    // Priorité haute/urgente = violet
    if (tache.priorite === 'URGENTE' || tache.priorite === 'HAUTE') {
      return '#8b5cf6';
    }
    
    switch (tache.statut) {
      case 'TERMINEE': return CouleurEvenement.TACHE_TERMINE;
      case 'EN_COURS': return CouleurEvenement.TACHE_EN_COURS;
      case 'A_FAIRE': return CouleurEvenement.TACHE_A_FAIRE;
      default: return CouleurEvenement.TACHE_A_FAIRE;
    }
  }

  /**
   * Créer une tâche depuis le calendrier (drag-drop)
   */
  creerTacheFromCalendrier(tache: Partial<TacheResponse>): Observable<TacheResponse> {
    return this.http.post<TacheResponse>(`${this.apiUrl}/taches`, tache);
  }

  /**
   * Déplacer un événement (drag-drop)
   */
  deplacerEvenement(id: string, nouvelleDateDebut: string, nouvelleDateFin: string): Observable<any> {
    // Détermine si c'est un congé ou une tâche
    if (id.startsWith('tache-')) {
      const tacheId = id.replace('tache-', '');
      return this.http.patch(`${this.apiUrl}/taches/${tacheId}/dates`, {
        dateDebut: nouvelleDateDebut,
        dateFin: nouvelleDateFin
      });
    }
    // Les congés ne peuvent pas être déplacés par drag-drop (workflow validation)
    return new Observable(observer => {
      observer.error('Les congés ne peuvent pas être déplacés');
    });
  }
}