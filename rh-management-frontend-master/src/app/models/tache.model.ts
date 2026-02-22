// src/app/models/tache.model.ts

import { Employe } from './employe.model';

export enum TypeTache {
  REUNION = 'REUNION',
  FORMATION = 'FORMATION',
  DEPLACEMENT = 'DEPLACEMENT',
  TACHE_ADMIN = 'TACHE_ADMIN',
  PROJET = 'PROJET',
  ENTRETIEN = 'ENTRETIEN',
  AUDIT = 'AUDIT'
}

export enum PrioriteTache {
  BASSE = 'BASSE',
  NORMALE = 'NORMALE',
  HAUTE = 'HAUTE',
  URGENTE = 'URGENTE'
}

export enum StatutTache {
  A_FAIRE = 'A_FAIRE',
  EN_COURS = 'EN_COURS',
  TERMINEE = 'TERMINEE',
  ANNULEE = 'ANNULEE'
}

export const TypeTacheLabels: Record<TypeTache, string> = {
  [TypeTache.REUNION]: 'اجتماع',
  [TypeTache.FORMATION]: 'تكوين',
  [TypeTache.DEPLACEMENT]: 'تنقل',
  [TypeTache.TACHE_ADMIN]: 'مهمة إدارية',
  [TypeTache.PROJET]: 'مشروع',
  [TypeTache.ENTRETIEN]: 'مقابلة',
  [TypeTache.AUDIT]: 'تدقيق'
};

export const PrioriteTacheLabels: Record<PrioriteTache, string> = {
  [PrioriteTache.BASSE]: 'منخفضة',
  [PrioriteTache.NORMALE]: 'عادية',
  [PrioriteTache.HAUTE]: 'عالية',
  [PrioriteTache.URGENTE]: 'عاجلة'
};

export const PrioriteTacheColors: Record<PrioriteTache, string> = {
  [PrioriteTache.BASSE]: '#6b7280',
  [PrioriteTache.NORMALE]: '#3b82f6',
  [PrioriteTache.HAUTE]: '#f59e0b',
  [PrioriteTache.URGENTE]: '#ef4444'
};

export const StatutTacheLabels: Record<StatutTache, string> = {
  [StatutTache.A_FAIRE]: 'للقيام به',
  [StatutTache.EN_COURS]: 'قيد التنفيذ',
  [StatutTache.TERMINEE]: 'منتهية',
  [StatutTache.ANNULEE]: 'ملغاة'
};

export interface Tache {
  id: number;
  titre: string;
  description?: string;
  type: TypeTache;
  priorite: PrioriteTache;
  dateDebut: string;
  dateFin: string;
  touteLaJournee: boolean;
  lieu?: string;
  lienVisio?: string;
  createurId: number;
  createur?: Employe;
  employesAssignes: Employe[];
  statut: StatutTache;
  tauxCompletion: number;
  dateCompletion?: string;
  remarques?: string;
  piecesJointes?: string[];
  estRecurrente: boolean;
  typeRecurrence?: string;
  dateFinRecurrence?: string;
  dateCreation: string;
}

export interface TacheRequest {
  titre: string;
  description?: string;
  type: TypeTache;
  priorite: PrioriteTache;
  dateDebut: string;
  dateFin: string;
  touteLaJournee: boolean;
  lieu?: string;
  lienVisio?: string;
  employesAssignesIds: number[];
  remarques?: string;
}

export interface TacheResponse extends Tache {
  createurNom?: string;
  createurPrenom?: string;
  employesAssignesNoms?: string[];
}
export interface TacheCalendrierEvent {
  id: number;
  title: string;
  start: string;
  end: string;
  color: string;
  textColor?: string;
  extendedProps: {
    type: 'TACHE';
    priorite: PrioriteTache;
    statut: StatutTache;
    employes: string[];
  };
}