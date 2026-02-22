import { Component, OnInit, inject, ChangeDetectorRef, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ServiceService } from '../../../services/service.service';
import { DirectionGeneraleService } from '../../../services/direction-generale.service';
import { DirectionService } from '../../../services/direction.service';
import { SousDirectionService } from '../../../services/sous-direction.service';
import { ServiceResponse, TypeRattachementService, TypeRattachementServiceLabels, getRattachementServiceDisplay } from '../../../models/service.model';
import { DirectionGeneraleDropdown } from '../../../models/direction-generale.model';
import { DirectionDropdown } from '../../../models/direction.model';
import { SousDirectionDropdown } from '../../../models/sous-direction.model';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-service-list',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './service-list.component.html',
  styleUrls: ['./service-list.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ServiceListComponent implements OnInit {
  
  private serviceService = inject(ServiceService);
  private dgService = inject(DirectionGeneraleService);
  private directionService = inject(DirectionService);
  private sousDirectionService = inject(SousDirectionService);
  private cdr = inject(ChangeDetectorRef);
  
  TypeRattachementService = TypeRattachementService;
  TypeRattachementServiceLabels = TypeRattachementServiceLabels;
  
  services: ServiceResponse[] = [];
  filteredServices: ServiceResponse[] = [];
  
  directionsGenerales: DirectionGeneraleDropdown[] = [];
  directions: DirectionDropdown[] = [];
  sousDirections: SousDirectionDropdown[] = [];
  
  loading = true;
  error: string | null = null;
  searchTerm = '';
  
  // Filtres hiérarchiques
  selectedDgId: number | null = null;
  selectedDirectionId: number | null = null;
  selectedSousDirectionId: number | null = null;
  
  showDeleteModal = false;
  selectedService: ServiceResponse | null = null;

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.loading = true;
    this.cdr.markForCheck();
    
    forkJoin({
      dgs: this.dgService.getForDropdown(),
      services: this.serviceService.getAll()
    }).subscribe({
      next: (result) => {
        this.directionsGenerales = result.dgs;
        this.services = result.services || [];
        this.filteredServices = [...this.services];
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.loading = false;
        this.error = '⚠️ خطأ في الاتصال بالخادم';
        this.cdr.markForCheck();
      }
    });
  }

  // Filtre par DG
  onFilterByDG(dgId: string): void {
    this.selectedDgId = dgId ? +dgId : null;
    this.selectedDirectionId = null;
    this.selectedSousDirectionId = null;
    this.directions = [];
    this.sousDirections = [];
    this.cdr.markForCheck();
    
    if (this.selectedDgId) {
      this.directionService.getDropdownByDG(this.selectedDgId).subscribe({
        next: (dirs) => {
          this.directions = dirs;
          this.cdr.markForCheck();
        },
        error: () => {
          this.directions = [];
        }
      });
    }
    
    this.applyFilter();
  }

  // Filtre par Direction
  onFilterByDirection(directionId: string): void {
    this.selectedDirectionId = directionId ? +directionId : null;
    this.selectedSousDirectionId = null;
    this.sousDirections = [];
    this.cdr.markForCheck();
    
    if (this.selectedDirectionId) {
      this.sousDirectionService.getDropdownByDirection(this.selectedDirectionId).subscribe({
        next: (sds) => {
          this.sousDirections = sds;
          this.cdr.markForCheck();
        },
        error: () => {
          this.sousDirections = [];
        }
      });
    }
    
    this.applyFilter();
  }

  // Filtre par SousDirection
  onFilterBySousDirection(sousDirectionId: string): void {
    this.selectedSousDirectionId = sousDirectionId ? +sousDirectionId : null;
    this.applyFilter();
  }

  onSearch(term: string): void {
    this.searchTerm = term;
    this.applyFilter();
  }

  applyFilter(): void {
    let result = [...this.services];
    
    if (this.selectedDgId) {
      result = result.filter(s => s.directionGeneraleDirectId === this.selectedDgId || 
        this.getServiceDGId(s) === this.selectedDgId);
    }
    
    if (this.selectedDirectionId) {
      result = result.filter(s => s.directionId === this.selectedDirectionId);
    }
    
    if (this.selectedSousDirectionId) {
      result = result.filter(s => s.sousDirectionId === this.selectedSousDirectionId);
    }
    
    if (this.searchTerm) {
      const lowerTerm = this.searchTerm.toLowerCase();
      result = result.filter(s => 
        s?.code?.toLowerCase().includes(lowerTerm) ||
        s?.nom?.toLowerCase().includes(lowerTerm) ||
        s?.localisation?.toLowerCase().includes(lowerTerm)
      );
    }
    
    this.filteredServices = result;
    this.cdr.markForCheck();
  }

  // Helper pour trouver la DG d'un service selon son type
  private getServiceDGId(s: ServiceResponse): number | null {
    switch (s.typeRattachement) {
      case TypeRattachementService.DIRECTION_GENERALE:
        return s.directionGeneraleDirectId || null;
      case TypeRattachementService.DIRECTION:
        // Trouver la DG de la direction - nécessiterait d'enrichir les données
        return null;
      case TypeRattachementService.SOUS_DIRECTION:
        // Trouver la DG via la sous-direction
        return null;
      default:
        return null;
    }
  }

  getRattachementDisplay(s: ServiceResponse): string {
    return getRattachementServiceDisplay(s);
  }

  toggleActif(service: ServiceResponse): void {
    if (!service?.id) return;
    
    const ancienEtat = service.actif;
    service.actif = !service.actif;
    this.cdr.markForCheck();
    
    const action = service.actif ? 'activer' : 'desactiver';
    
    this.serviceService[action](service.id).subscribe({
      next: () => {
        console.log('Statut changé');
      },
      error: () => {
        service.actif = ancienEtat;
        this.cdr.markForCheck();
        alert('خطأ في تغيير الحالة');
      }
    });
  }

  confirmDelete(service: ServiceResponse): void {
    this.selectedService = service;
    this.showDeleteModal = true;
    this.cdr.markForCheck();
  }

  closeModal(): void {
    this.showDeleteModal = false;
    this.selectedService = null;
    this.cdr.markForCheck();
  }

  deleteConfirmed(): void {
    if (!this.selectedService?.id) return;
    
    this.serviceService.delete(this.selectedService.id).subscribe({
      next: () => {
        this.services = this.services.filter(s => s.id !== this.selectedService!.id);
        this.applyFilter();
        this.closeModal();
      },
      error: () => {
        alert('خطأ في الحذف');
        this.closeModal();
      }
    });
  }
}