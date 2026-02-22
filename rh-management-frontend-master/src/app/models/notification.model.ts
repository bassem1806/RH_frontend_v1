// src/app/models/notification.model.ts

export enum TypeNotification {
  CONGE = 'CONGE',
  TACHE = 'TACHE',
  VALIDATION = 'VALIDATION',
  RAPPEL = 'RAPPEL',
  SYSTEME = 'SYSTEME',
  ALERTE = 'ALERTE'
}

export const TypeNotificationIcons: Record<TypeNotification, string> = {
  [TypeNotification.CONGE]: 'event',
  [TypeNotification.TACHE]: 'assignment',
  [TypeNotification.VALIDATION]: 'check_circle',
  [TypeNotification.RAPPEL]: 'notifications_active',
  [TypeNotification.SYSTEME]: 'info',
  [TypeNotification.ALERTE]: 'warning'
};

export const TypeNotificationColors: Record<TypeNotification, string> = {
  [TypeNotification.CONGE]: '#3b82f6',
  [TypeNotification.TACHE]: '#8b5cf6',
  [TypeNotification.VALIDATION]: '#10b981',
  [TypeNotification.RAPPEL]: '#f59e0b',
  [TypeNotification.SYSTEME]: '#6b7280',
  [TypeNotification.ALERTE]: '#ef4444'
};

export interface Notification {
  id: number;
  employeId: number;
  titre: string;
  message: string;
  type: TypeNotification;
  icone: string;
  couleur: string;
  lienAction?: string;
  referenceId?: number;
  referenceType?: string;
  estLue: boolean;
  dateLecture?: string;
  estArchivee: boolean;
  envoiEmail: boolean;
  emailEnvoye: boolean;
  dateEnvoiEmail?: string;
  estRecurrente: boolean;
  dateProchainEnvoi?: string;
  nombreRappels: number;
  maxRappels: number;
  dateCreation: string;
}

export interface NotificationConfig {
  id?: number;
  employeId: number;
  activerEmails: boolean;
  activerInApp: boolean;
  rappelCongeJours: number;
  rappelTacheHeures: number;
  rappelValidationHeures: number;
  notifierNouveauConge: boolean;
  notifierValidationConge: boolean;
  notifierNouvelleTache: boolean;
  notifierRappelTache: boolean;
  notifierAValider: boolean;
}