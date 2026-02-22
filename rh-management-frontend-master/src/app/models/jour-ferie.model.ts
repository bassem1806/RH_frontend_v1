// src/app/models/jour-ferie.model.ts

export enum TypeJourFerie {
  FIXE = 'FIXE',
  VARIABLE_ISLAM = 'VARIABLE_ISLAM',
  EXCEPTIONNEL = 'EXCEPTIONNEL'
}

export const TypeJourFerieLabels: Record<TypeJourFerie, string> = {
  [TypeJourFerie.FIXE]: 'ثابت',
  [TypeJourFerie.VARIABLE_ISLAM]: 'متغير (هجري)',
  [TypeJourFerie.EXCEPTIONNEL]: 'استثنائي'
};

export interface JourFerie {
  id: number;
  date: string;
  libelle: string;
  description?: string;
  type: TypeJourFerie;
  anneeReference: number;
  estWeekend: boolean;
  actif: boolean;
  dateCreation?: string;
}

export interface JourFerieRequest {
  date: string;
  libelle: string;
  description?: string;
  type: TypeJourFerie;
  anneeReference: number;
  estWeekend: boolean;
}

export interface JourFerieResponse extends JourFerie {
  typeLibelle: string;
  jourSemaine: string;
}