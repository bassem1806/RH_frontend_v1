import { Component, OnInit, inject, ChangeDetectorRef, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { DirectionService } from '../../../services/direction.service';
import { DirectionGeneraleService } from '../../../services/direction-generale.service';
import { DirectionResponse } from '../../../models/direction.model';
import { DirectionGeneraleDropdown } from '../../../models/direction-generale.model';

@Component({
  selector: 'app-direction-list',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './direction-list.component.html',
  styleUrls: ['./direction-list.component.css']
})
export class DirectionListComponent implements AfterViewInit {
  
  private directionService = inject(DirectionService);
  private dgService = inject(DirectionGeneraleService);
  private cdr = inject(ChangeDetectorRef);
  
  directions: DirectionResponse[] = [];
  filteredDirections: DirectionResponse[] = [];
  directionsGenerales: DirectionGeneraleDropdown[] = [];
  
  loading = true;
  error: string | null = null;
  searchTerm = '';
  selectedDgId: number | null = null;
  
  showDeleteModal = false;
  selectedDirection: DirectionResponse | null = null;

  ngAfterViewInit(): void {
    setTimeout(() => {
      this.loadData();
    }, 0);
  }

  loadData(): void {
    this.loading = true;
    
    // Charger les DG pour le filtre
    this.dgService.getForDropdown().subscribe({
      next: (dgs) => {
        this.directionsGenerales = dgs;
      },
      error: () => {
        console.error('Erreur chargement DG');
      }
    });
    
    // Charger les directions
    this.directionService.getAll().subscribe({
      next: (data) => {
        this.directions = data || [];
        this.filteredDirections = [...this.directions];
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.loading = false;
        this.error = '⚠️ خطأ في الاتصال بالخادم';
        this.cdr.detectChanges();
      }
    });
  }

  onSearch(term: string): void {
    this.searchTerm = term;
    this.applyFilter();
  }

  onFilterByDG(dgId: string): void {
    this.selectedDgId = dgId ? +dgId : null;
    this.applyFilter();
  }

  applyFilter(): void {
    let result = [...this.directions];
    
    // Filtre par DG
    if (this.selectedDgId) {
      result = result.filter(d => d.directionGeneraleId === this.selectedDgId);
    }
    
    // Filtre par recherche
    if (this.searchTerm) {
      const lowerTerm = this.searchTerm.toLowerCase();
      result = result.filter(d => 
        d?.code?.toLowerCase().includes(lowerTerm) ||
        d?.nom?.toLowerCase().includes(lowerTerm) ||
        d?.directionGeneraleNom?.toLowerCase().includes(lowerTerm)
      );
    }
    
    this.filteredDirections = result;
  }

  toggleActif(direction: DirectionResponse): void {
    if (!direction?.id) return;
    
    const ancienEtat = direction.actif;
    direction.actif = !direction.actif;
    this.cdr.detectChanges();
    
    const action = direction.actif ? 'activer' : 'desactiver';
    
    this.directionService[action](direction.id).subscribe({
      next: () => {
        console.log('Statut changé');
      },
      error: () => {
        direction.actif = ancienEtat;
        this.cdr.detectChanges();
        alert('خطأ في تغيير الحالة');
      }
    });
  }

  confirmDelete(direction: DirectionResponse): void {
    this.selectedDirection = direction;
    this.showDeleteModal = true;
  }

  closeModal(): void {
    this.showDeleteModal = false;
    this.selectedDirection = null;
  }

  deleteConfirmed(): void {
    if (!this.selectedDirection?.id) return;
    
    this.directionService.delete(this.selectedDirection.id).subscribe({
      next: () => {
        this.directions = this.directions.filter(d => d.id !== this.selectedDirection!.id);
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