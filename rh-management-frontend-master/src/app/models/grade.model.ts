// Enum pour le type de grade
export enum TypeGrade {
  CIVIL = 'CIVIL',
  MILITAIRE = 'MILITAIRE'
}

// Labels en arabe
export const TypeGradeLabels: Record<TypeGrade, string> = {
  [TypeGrade.CIVIL]: 'مدني',
  [TypeGrade.MILITAIRE]: 'عسكري'
};

// Interface pour les requêtes
export interface GradeRequest {
  typeGrade: TypeGrade;
  code: string;
  libelle: string;
  description?: string;
  niveauHierarchique?: number;
}


// AJOUTER CETTE INTERFACE :
export interface Grade {
  id: number;
  code: string;
  libelle: string;
  typeGrade: TypeGrade;
  niveauHierarchique: number;
  description?: string;
  actif: boolean;
  dateCreation?: string;
  dateModification?: string;
}

// Interface pour les réponses
export interface GradeResponse {
  id: number;
  typeGrade: TypeGrade;
  typeGradeLabel?: string;
  code: string;
  libelle: string;
  description?: string;
  niveauHierarchique?: number;
  actif: boolean;
  dateCreation: string;
  dateModification?: string;
}

// Interface pour dropdowns
export interface GradeDropdown {
  id: number;
  code: string;
  libelle: string;
  typeGrade: TypeGrade;
  niveauHierarchique?: number;
  displayLabel: string;
}

// Nouvelle interface pour les grades groupés
export interface GradesByType {
  civil: GradeDropdown[];
  militaire: GradeDropdown[];
} 

// Helper pour affichage
export function getGradeDisplay(g: GradeResponse | GradeDropdown): string {
  return `${g.code} - ${g.libelle}`;
}