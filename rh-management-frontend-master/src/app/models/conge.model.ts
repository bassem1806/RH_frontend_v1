// src/app/models/conge.model.ts

import { Employe } from './employe.model';

export enum StatutConge {
  BROUILLON = 'BROUILLON',
  EN_ATTENTE_N1 = 'EN_ATTENTE_N1',
  EN_ATTENTE_RH = 'EN_ATTENTE_RH',
  APPROUVE = 'APPROUVE',
  REFUSE_N1 = 'REFUSE_N1',
  REFUSE_RH = 'REFUSE_RH',
  ANNULE = 'ANNULE'
}

export const StatutCongeLabels: Record<StatutConge, string> = {
  [StatutConge.BROUILLON]: 'مسودة',
  [StatutConge.EN_ATTENTE_N1]: 'في انتظار المسؤول',
  [StatutConge.EN_ATTENTE_RH]: 'في انتظار الموارد البشرية',
  [StatutConge.APPROUVE]: 'موافق عليه',
  [StatutConge.REFUSE_N1]: 'مرفوض من المسؤول',
  [StatutConge.REFUSE_RH]: 'مرفوض من الموارد البشرية',
  [StatutConge.ANNULE]: 'ملغى'
};

export const StatutCongeColors: Record<StatutConge, string> = {
  [StatutConge.BROUILLON]: '#6b7280',
  [StatutConge.EN_ATTENTE_N1]: '#f59e0b',
  [StatutConge.EN_ATTENTE_RH]: '#3b82f6',
  [StatutConge.APPROUVE]: '#10b981',
  [StatutConge.REFUSE_N1]: '#ef4444',
  [StatutConge.REFUSE_RH]: '#dc2626',
  [StatutConge.ANNULE]: '#9ca3af'
};

export interface CongePeriode {
  id?: number;
  numeroPeriode: number;
  dateDebut: string;
  dateFin: string;
  nombreJours: number;
  nombreJoursOuvres: number;
  commentaire?: string;
}
export interface CongeResponse extends Conge {
  employeNom?: string;
  employePrenom?: string;
  typeCongeLibelle: string;
  typeCongeCode?: string;
  validateurN1Nom?: string;
  validateurRHNom?: string;
  periodes: CongePeriode[];
}

export interface Conge {
  id: number;
  employeId: number;
  employe?: Employe;
  typeCongeId: number;
  typeCongeLibelle?: string;
  statut: StatutConge;
  periodes: CongePeriode[];
  nombreJoursTotal: number;
  nombreJoursOuvres: number;
  motif?: string;
  exceptionDemandee: boolean;
  exceptionMotif?: string;
  justificatifUrl?: string;
  justificatifNom?: string;
  validateurN1Id?: number;
  validateurN1Nom?: string;
  dateValidationN1?: string;
  commentaireN1?: string;
  validateurRHId?: number;
  validateurRHNom?: string;
  dateValidationRH?: string;
  commentaireRH?: string;
  dateCreation: string;
  dateModification?: string;
}

export interface CongeRequest {
  employeId: number;
  typeCongeId: number;
  periodes: CongePeriodeRequest[];
  motif?: string;
  exceptionDemandee: boolean;
  exceptionMotif?: string;
}

export interface CongePeriodeRequest {
  numeroPeriode: number;
  dateDebut: string;
  dateFin: string;
  commentaire?: string;
}

export interface CongeValidationRequest {
  approuve: boolean;
  commentaire?: string;
}

export interface CongeCalendrierEvent {
  id: number;
  title: string;
  start: string;
  end: string;
  color: string;
  textColor?: string;
  extendedProps: {
    type: 'CONGE';
    statut: StatutConge;
    employeNom: string;
    typeConge: string;
  };
}