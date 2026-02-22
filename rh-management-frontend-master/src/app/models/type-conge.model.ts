// src/app/models/type-conge.model.ts

export interface TypeConge {
  id: number;
  code: string;
  libelle: string;
  description?: string;
  soldeAnnuel: number;
  maxJoursConsecutifs: number;
  minJoursEntreConges: number;
  autoriserDepassementMax: boolean;
  autoriserSansDelai: boolean;
  saisieMotifObligatoire: boolean;
  cumulable: boolean;
  justificatifRequis: boolean;
  actif: boolean;
  dateCreation?: string;
  dateModification?: string;
}

export interface TypeCongeRequest {
  code: string;
  libelle: string;
  description?: string;
  soldeAnnuel: number;
  maxJoursConsecutifs: number;
  minJoursEntreConges: number;
  autoriserDepassementMax: boolean;
  autoriserSansDelai: boolean;
  saisieMotifObligatoire: boolean;
  cumulable: boolean;
  justificatifRequis: boolean;
}

export interface TypeCongeResponse extends TypeConge {
  reglesResume: string;
}