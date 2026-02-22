// Enum pour le type de rattachement
export enum TypeRattachementService {
  DIRECTION_GENERALE = 'DIRECTION_GENERALE',
  DIRECTION = 'DIRECTION',
  SOUS_DIRECTION = 'SOUS_DIRECTION'
}

// Labels en arabe
export const TypeRattachementServiceLabels: Record<TypeRattachementService, string> = {
  [TypeRattachementService.DIRECTION_GENERALE]: 'مباشرة ← DG',
  [TypeRattachementService.DIRECTION]: 'مباشرة ← إدارة',
  [TypeRattachementService.SOUS_DIRECTION]: '← مصلحة فرعية'
};

// Interface pour les requêtes
export interface ServiceRequest {
  code: string;
  nom: string;
  description?: string;
  localisation?: string;
  typeRattachement: TypeRattachementService;
  directionGeneraleDirectId?: number;
  directionId?: number;
  sousDirectionId?: number;
  responsableId?: number;
}

// Interface pour les réponses
export interface ServiceResponse {
  id: number;
  code: string;
  nom: string;
  description?: string;
  localisation?: string;
  actif: boolean;
  dateCreation: string;
  dateModification?: string;
  typeRattachement: TypeRattachementService;
  directionGeneraleDirectId?: number;
  directionId?: number;
  sousDirectionId?: number;
  responsableId?: number;
  directionGeneraleDirectNom?: string;
  directionNom?: string;
  sousDirectionNom?: string;
  responsableNom?: string;
  cheminHierarchy?: string;
}

// Interface pour dropdowns
export interface ServiceDropdown {
  id: number;
  code: string;
  nom: string;
  typeRattachement: TypeRattachementService;
  cheminHierarchy?: string;
}

// Helpers
export function getServiceDisplay(s: ServiceResponse | ServiceDropdown): string {
  return `${s.code} - ${s.nom}`;
}

export function getRattachementServiceDisplay(s: ServiceResponse): string {
  switch (s.typeRattachement) {
    case TypeRattachementService.DIRECTION_GENERALE:
      return s.directionGeneraleDirectNom ? `مباشرة ← ${s.directionGeneraleDirectNom}` : 'مباشرة ← إدارة عامة';
    case TypeRattachementService.DIRECTION:
      return s.directionNom ? `مباشرة ← ${s.directionNom}` : 'مباشرة ← إدارة';
    case TypeRattachementService.SOUS_DIRECTION:
      return s.sousDirectionNom ? `← ${s.sousDirectionNom}` : '← مصلحة فرعية';
    default:
      return '-';
  }
}