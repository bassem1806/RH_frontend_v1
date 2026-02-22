// Interface pour les requêtes
export interface DirectionRequest {
  code: string;
  nom: string;
  description?: string;
  directionGeneraleId: number; // ← Clé étrangère obligatoire
}

// Interface pour les réponses
export interface DirectionResponse {
  id: number;
  code: string;
  nom: string;
  description?: string;
  actif: boolean;
  dateCreation: string;
  dateModification?: string;
  directionGeneraleId: number;
  directionGeneraleNom?: string; // ← Pour affichage
}

// Interface pour dropdowns
export interface DirectionDropdown {
  id: number;
  code: string;
  nom: string;
}

// Helper
export function getDirectionDisplay(d: DirectionResponse | DirectionDropdown): string {
  return `${d.code} - ${d.nom}`;
}