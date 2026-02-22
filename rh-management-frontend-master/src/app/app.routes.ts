// src/app/app.routes.ts
import { Routes } from '@angular/router';

export const routes: Routes = [
  // Redirection par défaut
  {
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full'
  },
  
  // Tableau de bord
  {
    path: 'dashboard',
    loadComponent: () => import('./components/dashboard/dashboard.component')
      .then(m => m.DashboardComponent)
  },
  
  // ==========================================
  // STRUCTURE ORGANISATIONNELLE (EXISTANTS)
  // ==========================================
  
  // Directions Générales
  {
    path: 'directions-generales',
    loadComponent: () => import('./components/direction-generale/direction-generale-list/direction-generale-list.component')
      .then(m => m.DirectionGeneraleListComponent)
  },
  {
    path: 'directions-generales/nouveau',
    loadComponent: () => import('./components/direction-generale/direction-generale-form/direction-generale-form.component')
      .then(m => m.DirectionGeneraleFormComponent)
  },
  {
    path: 'directions-generales/edit/:id',
    loadComponent: () => import('./components/direction-generale/direction-generale-form/direction-generale-form.component')
      .then(m => m.DirectionGeneraleFormComponent)
  },
  
  // Directions
  {
    path: 'directions',
    loadComponent: () => import('./components/direction/direction-list/direction-list.component')
      .then(m => m.DirectionListComponent)
  },
  {
    path: 'directions/nouveau',
    loadComponent: () => import('./components/direction/direction-form/direction-form.component')
      .then(m => m.DirectionFormComponent)
  },
  {
    path: 'directions/edit/:id',
    loadComponent: () => import('./components/direction/direction-form/direction-form.component')
      .then(m => m.DirectionFormComponent)
  },
  
  // Sous-Directions
  {
    path: 'sous-directions',
    loadComponent: () => import('./components/sous-direction/sous-direction-list/sous-direction-list.component')
      .then(m => m.SousDirectionListComponent)
  },
  {
    path: 'sous-directions/nouveau',
    loadComponent: () => import('./components/sous-direction/sous-direction-form/sous-direction-form.component')
      .then(m => m.SousDirectionFormComponent)
  },
  {
    path: 'sous-directions/edit/:id',
    loadComponent: () => import('./components/sous-direction/sous-direction-form/sous-direction-form.component')
      .then(m => m.SousDirectionFormComponent)
  },
  
  // Services
  {
    path: 'services',
    loadComponent: () => import('./components/service/service-list/service-list.component')
      .then(m => m.ServiceListComponent)
  },
  {
    path: 'services/nouveau',
    loadComponent: () => import('./components/service/service-form/service-form.component')
      .then(m => m.ServiceFormComponent)
  },
  {
    path: 'services/edit/:id',
    loadComponent: () => import('./components/service/service-form/service-form.component')
      .then(m => m.ServiceFormComponent)
  },
  
  // ==========================================
  // EMPLOYÉS (EXISTANT)
  // ==========================================
  
  {
    path: 'employes',
    loadComponent: () => import('./components/employe/employe-list/employe-list.component')
      .then(m => m.EmployeListComponent)
  },
  {
    path: 'employes/nouveau',
    loadComponent: () => import('./components/employe/employe-form/employe-form.component')
      .then(m => m.EmployeFormComponent)
  },
  {
    path: 'employes/edit/:id',
    loadComponent: () => import('./components/employe/employe-form/employe-form.component')
      .then(m => m.EmployeFormComponent)
  },
  
  // ==========================================
  // MODULES À VENIR (Commentés pour l'instant)
  // ==========================================
  
  
  // Grades
// Routes Grades - DÉCOMMENTER
{
  path: 'grades',
  loadComponent: () => import('./components/grade/grade-list/grade-list.component')
    .then(m => m.GradeListComponent)
},
{
  path: 'grades/nouveau',
  loadComponent: () => import('./components/grade/grade-form/grade-form.component')
    .then(m => m.GradeFormComponent)
},
{
  path: 'grades/edit/:id',
  loadComponent: () => import('./components/grade/grade-form/grade-form.component')
    .then(m => m.GradeFormComponent)
},
/*
  // Types de Congé
  {
    path: 'types-conges',
    loadComponent: () => import('./components/type-conge/type-conge-list/type-conge-list.component')
      .then(m => m.TypeCongeListComponent)
  },
  
  // Congés
  {
    path: 'conges',
    loadComponent: () => import('./components/conge/conge-list/conge-list.component')
      .then(m => m.CongeListComponent)
  },
  {
    path: 'conges/nouveau',
    loadComponent: () => import('./components/conge/conge-form/conge-form.component')
      .then(m => m.CongeFormComponent)
  },
  {
    path: 'conges/calendrier',
    loadComponent: () => import('./components/conge/conge-calendar/conge-calendar.component')
      .then(m => m.CongeCalendarComponent)
  },
  
  // Tâches
  {
    path: 'taches',
    loadComponent: () => import('./components/tache/tache-list/tache-list.component')
      .then(m => m.TacheListComponent)
  },
  {
    path: 'taches/calendrier',
    loadComponent: () => import('./components/tache/tache-calendar/tache-calendar.component')
      .then(m => m.TacheCalendarComponent)
  },
  */
  

    // Route Calendrier (AJOUTER)
  {
    path: 'calendrier',
    loadComponent: () => import('./components/calendrier/calendrier.component')
      .then(m => m.CalendrierComponent)
  },
   
  // 404 - Page simple à créer
  {
    path: '**',
    redirectTo: 'dashboard'
  }
];