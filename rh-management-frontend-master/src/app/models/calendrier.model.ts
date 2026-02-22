// Types d'événements dans le calendrier
export enum TypeEvenementCalendrier {
  CONGE = 'CONGE',
  TACHE = 'TACHE',
  REUNION = 'REUNION',
  FORMATION = 'FORMATION',
  DEPLACEMENT = 'DEPLACEMENT'
}

// Statut pour coloration
export enum StatutEvenementCalendrier {
  BROUILLON = 'BROUILLON',
  EN_ATTENTE = 'EN_ATTENTE',
  APPROUVE = 'APPROUVE',
  REFUSE = 'REFUSE',
  A_FAIRE = 'A_FAIRE',
  EN_COURS = 'EN_COURS',
  TERMINE = 'TERMINE'
}

// Interface pour les événements FullCalendar
export interface CalendrierEvenement {
  id: string;
  title: string;
  start: string;           // ISO date string
  end: string;             // ISO date string
  allDay?: boolean;
  
  // Données métier
  type: TypeEvenementCalendrier;
  statut: StatutEvenementCalendrier;
  
  // Relations
  employeId?: number;
  employeNom?: string;
  
  // Pour affichage détaillé
  description?: string;
  lieu?: string;
  couleur?: string;        // Couleur personnalisée
  
  // Extended props pour FullCalendar
  extendedProps?: {
    type: TypeEvenementCalendrier;
    statut: StatutEvenementCalendrier;
    employeId?: number;
    employeNom?: string;
    description?: string;
    lieu?: string;
    // Pour congés
    nombreJours?: number;
    // Pour tâches
    priorite?: string;
    tauxCompletion?: number;
  };
}

// Filtres pour le calendrier
export interface CalendrierFiltres {
  dateDebut: string;
  dateFin: string;
  employeId?: number;
  type?: TypeEvenementCalendrier;
  statut?: StatutEvenementCalendrier;
}

// Réponse API
export interface CalendrierResponse {
  evenements: CalendrierEvenement[];
  totalConges: number;
  totalTaches: number;
  totalReunions: number;
}

// Labels pour affichage
export const TypeEvenementLabels: Record<TypeEvenementCalendrier, string> = {
  [TypeEvenementCalendrier.CONGE]: 'عطلة',
  [TypeEvenementCalendrier.TACHE]: 'مهمة',
  [TypeEvenementCalendrier.REUNION]: 'اجتماع',
  [TypeEvenementCalendrier.FORMATION]: 'تكوين',
  [TypeEvenementCalendrier.DEPLACEMENT]: 'تنقل'
};

// Code couleur final
export const CouleurEvenement = {
  // Congés
  CONGE_APPROUVE: '#22c55e',    // 🟩 Vert
  CONGE_EN_ATTENTE: '#f59e0b',  // 🟨 Orange
  CONGE_REFUSE: '#ef4444',      // 🟥 Rouge
  
  // Tâches
  TACHE_A_FAIRE: '#3b82f6',     // 🟦 Bleu
  TACHE_EN_COURS: '#8b5cf6',    // 🟪 Violet
  TACHE_TERMINE: '#10b981',     // 🟩 Vert clair
  
  // Réunions
  REUNION: '#06b6d4',           // 🩵 Cyan
  
  // Formation/Déplacement
  FORMATION: '#f97316',         // 🟠 Orange foncé
  DEPLACEMENT: '#64748b'        // ⬜ Gris
};