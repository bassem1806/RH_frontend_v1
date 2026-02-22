// Enum pour le type de rattachement
export enum TypeRattachementSousDirection {
  DIRECTION_GENERALE = 'DIRECTION_GENERALE',
  DIRECTION = 'DIRECTION'
}

// Labels en arabe
export const TypeRattachementLabels: Record<TypeRattachementSousDirection, string> = {
  [TypeRattachementSousDirection.DIRECTION_GENERALE]: 'مباشرة ← إدارة عامة',
  [TypeRattachementSousDirection.DIRECTION]: 'عبر الإدارة'
};

// Interface pour les requêtes
export interface SousDirectionRequest {
  code: string;
  nom: string;
  description?: string;
  typeRattachement: TypeRattachementSousDirection;
  directionGeneraleDirectId: number; // ← CORRIGÉ: directionGeneraleDirectId (pas directionGeneraleId)
  directionId?: number | null; // Optionnel
}

// Interface pour les réponses
export interface SousDirectionResponse {
  id: number;
  code: string;
  nom: string;
  description?: string;
  actif: boolean;
  dateCreation: string;
  dateModification?: string;
  typeRattachement: TypeRattachementSousDirection;
  directionGeneraleId: number;
  directionGeneraleNom?: string;
  directionId?: number;
  directionNom?: string;
}

// Interface pour dropdowns
export interface SousDirectionDropdown {
  id: number;
  code: string;
  nom: string;
  typeRattachement: TypeRattachementSousDirection;
  directionNom?: string;
}

// Helper pour affichage
export function getSousDirectionDisplay(sd: SousDirectionResponse | SousDirectionDropdown): string {
  return `${sd.code} - ${sd.nom}`;
}

// Helper pour affichage du rattachement
export function getRattachementDisplay(sd: SousDirectionResponse): string {
  if (sd.typeRattachement === TypeRattachementSousDirection.DIRECTION_GENERALE) {
    return 'مباشرة ← DG';
  }
  return sd.directionNom || 'عبر الإدارة';
}