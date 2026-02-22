import { Component, OnInit, inject, ChangeDetectorRef, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { EmployeService } from '../../../services/employe.service';
import { DirectionGeneraleService } from '../../../services/direction-generale.service';
import { DirectionService } from '../../../services/direction.service';
import { SousDirectionService } from '../../../services/sous-direction.service';
import { ServiceService } from '../../../services/service.service';
import { 
  EmployeResponse, 
  NiveauRattachementEmploye, 
  NiveauRattachementLabels,
  Fonction,
  FonctionLabels,
  getEmployeDisplay
} from '../../../models/employe.model';
import { DirectionGeneraleDropdown } from '../../../models/direction-generale.model';
import { DirectionDropdown } from '../../../models/direction.model';
import { SousDirectionDropdown } from '../../../models/sous-direction.model';
import { ServiceDropdown } from '../../../models/service.model';

@Component({
  selector: 'app-employe-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './employe-list.component.html',
  styleUrls: ['./employe-list.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class EmployeListComponent implements OnInit {
  
  private employeService = inject(EmployeService);
  private dgService = inject(DirectionGeneraleService);
  private directionService = inject(DirectionService);
  private sousDirectionService = inject(SousDirectionService);
  private serviceService = inject(ServiceService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);
  
  // Exposer les enums et fonctions au template
  NiveauRattachementEmploye = NiveauRattachementEmploye;
  NiveauRattachementLabels = NiveauRattachementLabels;
  Fonction = Fonction;
  FonctionLabels = FonctionLabels;
  
  // Données
  employes: EmployeResponse[] = [];
  filteredEmployes: EmployeResponse[] = [];
  loading = false;
  error: string | null = null;
  
  // Filtres
  searchTerm = '';
  selectedDgId: number | null = null;
  selectedDirectionId: number | null = null;
  selectedSousDirectionId: number | null = null;
  selectedServiceId: number | null = null;
  
  // Listes déroulantes
  directionsGenerales: DirectionGeneraleDropdown[] = [];
  directions: DirectionDropdown[] = [];
  sousDirections: SousDirectionDropdown[] = [];
  services: ServiceDropdown[] = [];
  
  // Modal
  showDeleteModal = false;
  selectedEmploye: EmployeResponse | null = null;

  ngOnInit(): void {
    this.loadData();
  }

  // ═════════════════════════════════════════════════════════════════
  // CHARGEMENT DES DONNÉES
  // ═════════════════════════════════════════════════════════════════

  loadData(): void {
    this.loading = true;
    this.error = null;
    
    this.employeService.getAll().subscribe({
      next: (data) => {
        console.log('✅ Employés chargés:', data);
        console.log('📋 IDs reçus:', data.map(e => e.id)); // ⭐ VOIR LES IDs
        
        this.employes = data;
        this.applyFilters();
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: (err) => {
        console.error('❌ Erreur:', err);
        this.error = 'خطأ في تحميل البيانات';
        this.loading = false;
        this.cdr.markForCheck();
      }
    });
    // ...
  
    
    // Charger les DGs pour les filtres
    this.dgService.getForDropdown().subscribe({
      next: (dgs) => {
        this.directionsGenerales = dgs;
        this.cdr.markForCheck();
      }
    });
  }

  // ═════════════════════════════════════════════════════════════════
  // FILTRES
  // ═════════════════════════════════════════════════════════════════

  onSearch(term: string): void {
    this.searchTerm = term.toLowerCase();
    this.applyFilters();
  }

  onFilterByDG(dgId: string): void {
    this.selectedDgId = dgId ? Number(dgId) : null;
    this.selectedDirectionId = null;
    this.selectedSousDirectionId = null;
    this.selectedServiceId = null;
    this.directions = [];
    this.sousDirections = [];
    this.services = [];
    
    if (this.selectedDgId) {
      this.loadDirections(this.selectedDgId);
    }
    
    this.applyFilters();
  }

  onFilterByDirection(dirId: string): void {
    this.selectedDirectionId = dirId ? Number(dirId) : null;
    this.selectedSousDirectionId = null;
    this.selectedServiceId = null;
    this.sousDirections = [];
    this.services = [];
    
    if (this.selectedDirectionId) {
      this.loadSousDirections(this.selectedDirectionId);
    }
    
    this.applyFilters();
  }

  onFilterBySousDirection(sdId: string): void {
    this.selectedSousDirectionId = sdId ? Number(sdId) : null;
    this.selectedServiceId = null;
    this.services = [];
    
    if (this.selectedSousDirectionId) {
      this.loadServices(this.selectedSousDirectionId);
    }
    
    this.applyFilters();
  }

  onFilterByService(serviceId: string): void {
    this.selectedServiceId = serviceId ? Number(serviceId) : null;
    this.applyFilters();
  }

  applyFilters(): void {
    this.filteredEmployes = this.employes.filter(e => {
      // Filtre recherche texte
      if (this.searchTerm) {
        const nomComplet = (e.nomComplet || '').toLowerCase();
        const cin = (e.cin || '').toLowerCase();
        const cnrps = (e.cnrps || '').toLowerCase();
        if (!nomComplet.includes(this.searchTerm) && 
            !cin.includes(this.searchTerm) && 
            !cnrps.includes(this.searchTerm)) {
          return false;
        }
      }
      
      // Filtre DG
      if (this.selectedDgId && e.directionGeneraleId !== this.selectedDgId) {
        return false;
      }
      
      // Filtre Direction
      if (this.selectedDirectionId && e.directionId !== this.selectedDirectionId) {
        return false;
      }
      
      // Filtre SousDirection
      if (this.selectedSousDirectionId && e.sousDirectionId !== this.selectedSousDirectionId) {
        return false;
      }
      
      // Filtre Service
      if (this.selectedServiceId && e.serviceId !== this.selectedServiceId) {
        return false;
      }
      
      return true;
    });
    
    this.cdr.markForCheck();
  }

  // ═════════════════════════════════════════════════════════════════
  // CHARGEMENT DES LISTES EN CASCADE
  // ═════════════════════════════════════════════════════════════════

  loadDirections(dgId: number): void {
    this.directionService.getDropdownByDG(dgId).subscribe({
      next: (dirs) => {
        this.directions = dirs;
        this.cdr.markForCheck();
      }
    });
  }

  loadSousDirections(dirId: number): void {
    this.sousDirectionService.getDropdownByDirection(dirId).subscribe({
      next: (sds) => {
        this.sousDirections = sds;
        this.cdr.markForCheck();
      }
    });
  }

  loadServices(sdId: number): void {
    this.serviceService.getDropdownBySousDirection(sdId).subscribe({
      next: (svcs) => {
        this.services = svcs;
        this.cdr.markForCheck();
      }
    });
  }

  // ═════════════════════════════════════════════════════════════════
  // HELPERS D'AFFICHAGE
  // ═════════════════════════════════════════════════════════════════

  getEmployeDisplay(e: EmployeResponse): string {
    return getEmployeDisplay(e);
  }

  getFonctionDisplay(e: EmployeResponse): string {
    return FonctionLabels[e.fonction] || 'موظف';
  }

  getNiveauLabel(niveau: NiveauRattachementEmploye | undefined): string {
    if (!niveau) return '';
    return NiveauRattachementLabels[niveau] || '';
  }

  // ⭐ CORRECTION : URL complète de la photo
  getPhotoUrl(photoUrl: string | null | undefined): string {
    if (!photoUrl) return '';
    if (photoUrl.startsWith('http')) return photoUrl;
    return `http://localhost:8081${photoUrl}`;
  }

  // ⭐ CORRECTION : Gestion erreur photo
  onPhotoError(event: Event): void {
    const img = event.target as HTMLImageElement;
    img.style.display = 'none';
  }

  // ═════════════════════════════════════════════════════════════════
  // ACTIONS
  // ═════════════════════════════════════════════════════════════════

  toggleActif(e: EmployeResponse): void {
    console.log('🔄 Toggle actif pour employé ID:', e.id);
    
    const operation = e.actif 
      ? this.employeService.desactiver(e.id)
      : this.employeService.activer(e.id);
    
    operation.subscribe({
      next: () => {
        console.log('✅ Statut changé avec succès');
        e.actif = !e.actif;
        this.cdr.markForCheck();
      },
      error: (err) => {
        console.error('❌ Erreur toggle:', err);
        alert('خطأ في تغيير الحالة: ' + (err.error?.message || err.message));
      }
    });
  }

  // Ouvrir le modal de confirmation
  confirmDelete(e: EmployeResponse): void {
    this.selectedEmploye = e;
    this.showDeleteModal = true;
  }

  // Fermer le modal
  closeModal(): void {
    this.showDeleteModal = false;
    this.selectedEmploye = null;
  }

  // ⭐ CORRECTION : Vraie suppression (pas désactivation)
  deleteConfirmed(): void {
    if (!this.selectedEmploye) return;
    
    this.employeService.supprimer(this.selectedEmploye.id).subscribe({
      next: () => {
        this.closeModal();
        // ⭐ RECHARGEMENT COMPLET pour éviter tout cache
        window.location.reload(); 
      },
      error: (err) => {
        alert('خطأ في حذف الموظف: ' + (err.error?.message || err.message));
        this.closeModal();
      }
    });
  }
}