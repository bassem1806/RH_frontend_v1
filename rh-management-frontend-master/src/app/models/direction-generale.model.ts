// Interface pour les requêtes (création/modification)
export interface DirectionGeneraleRequest {
  code: string;
  nom: string;
  description?: string;
}

// Interface pour les réponses (lecture)
export interface DirectionGeneraleResponse {
  id: number;
  code: string;
  nom: string;
  description?: string;
  actif: boolean;
  dateCreation: string;
  dateModification?: string;
}

// Interface pour les dropdowns (cascading)
export interface DirectionGeneraleDropdown {
  id: number;
  code: string;
  nom: string;
}

// Helper pour affichage
export function getDirectionGeneraleDisplay(dg: DirectionGeneraleResponse | DirectionGeneraleDropdown): string {
  return `${dg.code} - ${dg.nom}`;
}