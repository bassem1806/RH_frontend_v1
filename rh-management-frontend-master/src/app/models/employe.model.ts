// Enum pour le niveau de rattachement
export enum NiveauRattachementEmploye {
  DIRECTION_GENERALE = 'DIRECTION_GENERALE',
  DIRECTION = 'DIRECTION',
  SOUS_DIRECTION = 'SOUS_DIRECTION',
  SERVICE = 'SERVICE'
}

// Enum pour la fonction (unique)
export enum Fonction {
  EMPLOYE = 'EMPLOYE',
  CHEF_SERVICE = 'CHEF_SERVICE',
  SOUS_DIRECTEUR = 'SOUS_DIRECTEUR',
  DIRECTEUR = 'DIRECTEUR',
  DIRECTEUR_GENERAL = 'DIRECTEUR_GENERAL'
}

// ⭐ AJOUT : Enum Role pour compatibilité (gardé pour ancien code)
export enum Role {
  EMPLOYE = 'EMPLOYE',
  CHEF_SERVICE = 'CHEF_SERVICE',
  SOUS_DIRECTEUR = 'SOUS_DIRECTEUR',
  DIRECTEUR = 'DIRECTEUR',
  DIRECTEUR_GENERAL = 'DIRECTEUR_GENERAL'
}

// Labels en arabe
export const NiveauRattachementLabels: Record<NiveauRattachementEmploye, string> = {
  [NiveauRattachementEmploye.DIRECTION_GENERALE]: 'إدارة عامة',
  [NiveauRattachementEmploye.DIRECTION]: 'إدارة',
  [NiveauRattachementEmploye.SOUS_DIRECTION]: 'مصلحة فرعية',
  [NiveauRattachementEmploye.SERVICE]: 'خدمة'
};

export const FonctionLabels: Record<Fonction, string> = {
  [Fonction.EMPLOYE]: 'موظف',
  [Fonction.CHEF_SERVICE]: 'رئيس مصلحة',
  [Fonction.SOUS_DIRECTEUR]: 'مدير مصلحة فرعية',
  [Fonction.DIRECTEUR]: 'مدير',
  [Fonction.DIRECTEUR_GENERAL]: 'مدير عام'
};

// ⭐ AJOUT : Labels pour Role (compatibilité)
export const RoleLabels: Record<Role, string> = {
  [Role.EMPLOYE]: 'موظف',
  [Role.CHEF_SERVICE]: 'رئيس مصلحة',
  [Role.SOUS_DIRECTEUR]: 'مدير مصلحة فرعية',
  [Role.DIRECTEUR]: 'مدير',
  [Role.DIRECTEUR_GENERAL]: 'مدير عام'
};

// Interface pour les requêtes
export interface EmployeRequest {
  nom: string;
  prenom: string;
  dateNaissance: string;
  cin: string;
  cnrps: string;
  telephone?: string;
  adresse?: string;
  dateEmbauche: string;
  photoUrl?: string;
    managerId?: number | null;      // ⭐ Ajouter | null
  managerN2Id?: number | null;    // ⭐ Ajouter | null
  // Rattachement
  niveauRattachement: NiveauRattachementEmploye;
  directionGeneraleId?: number;
  directionId?: number;
  sousDirectionId?: number;
  serviceId?: number;
  
  // Grade et fonction
  gradeId: number;
  fonction: Fonction;
  
  // Managers hiérarchiques

  
  // Compatibilité backend
  estChefService?: boolean;
  roles?: Role[];  // ⭐ AJOUT pour compatibilité
}

// Interface pour les réponses
// Interface pour les réponses
export interface EmployeResponse {
  id: number;
  nom: string;
  prenom: string;
  nomComplet: string;
  dateNaissance: string;
  cin: string;
  cnrps: string;
  telephone?: string;
  adresse?: string;
  dateEmbauche: string;
  dateSortie?: string;
  photoUrl?: string;
  actif: boolean;
  
  // Rattachement
  niveauRattachement: NiveauRattachementEmploye;
  directionGeneraleId?: number;
  directionGeneraleNom?: string;
  directionId?: number;
  directionNom?: string;
  sousDirectionId?: number;
  sousDirectionNom?: string;
  serviceId?: number;
  serviceNom?: string;
  
  // Grade et fonction
  gradeId: number;
  gradeCode?: string;
  gradeLibelle?: string;
  gradeType?: string;
  
  // ⭐ CORRECTION : Ajout du champ fonction (manquant !)
  fonction: Fonction;
  
  // Hiérarchi
  managerId?: number;
  managerNom?: string;
  managerN2Id?: number;
  managerN2Nom?: string;
  
  // Compatibilité
  estChefService?: boolean;
  roles?: Role[];
  
  // Timestamps
  dateCreation: string;
  dateModification?: string;
}

// Interface pour dropdowns/simple
export interface EmployeSimple {
  id: number;
  nom: string;
  prenom: string;
  nomComplet: string;
  gradeLibelle?: string;
  fonction: Fonction;
  estChefService?: boolean;  // ⭐ AJOUT
  roles?: Role[];  // ⭐ AJOUT
}

export interface Employe {
  id: number;
  nom: string;
  prenom: string;
  email?: string;
  telephone?: string;
  photoUrl?: string;
  actif: boolean;
   nomComplet: string;
  gradeLibelle?: string;
  fonction: Fonction;
  estChefService?: boolean;  // ⭐ AJOUT
  roles?: Role[];  // ⭐ AJOUT
  // Ajoutez d'autres champs selon votre backend
}


// Helpers
export function getEmployeDisplay(e: EmployeResponse | EmployeSimple): string {
  return e.nomComplet || `${e.prenom} ${e.nom}`;
}

export function getFonctionLabel(fonction: Fonction): string {
  return FonctionLabels[fonction] || 'موظف';
}

// ⭐ AJOUT : Fonction pour compatibilité (utilisée dans liste)
export function getFonctionDisplay(fonction: Fonction): string {
  return FonctionLabels[fonction] || 'موظف';
}

// ⭐ AJOUT : Fonction pour compatibilité ancien code
export function getRoleDisplay(roles: Role[] | undefined): string {
  if (!roles || roles.length === 0) return 'موظف';
  return roles.map(r => RoleLabels[r]).join(', ');
}