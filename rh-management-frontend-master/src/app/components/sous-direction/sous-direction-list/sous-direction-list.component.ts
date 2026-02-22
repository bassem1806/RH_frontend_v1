import { Component, OnInit, inject, ChangeDetectorRef, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { SousDirectionService } from '../../../services/sous-direction.service';
import { DirectionGeneraleService } from '../../../services/direction-generale.service';
import { DirectionService } from '../../../services/direction.service';
import { SousDirectionResponse, TypeRattachementSousDirection, TypeRattachementLabels, getRattachementDisplay } from '../../../models/sous-direction.model';
import { DirectionGeneraleDropdown } from '../../../models/direction-generale.model';
import { DirectionDropdown } from '../../../models/direction.model';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-sous-direction-list',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './sous-direction-list.component.html',
  styleUrls: ['./sous-direction-list.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SousDirectionListComponent implements OnInit {
  
  private sousDirectionService = inject(SousDirectionService);
  private dgService = inject(DirectionGeneraleService);
  private directionService = inject(DirectionService);
  private cdr = inject(ChangeDetectorRef);
  
  TypeRattachementSousDirection = TypeRattachementSousDirection;
  TypeRattachementLabels = TypeRattachementLabels;
  
  sousDirections: SousDirectionResponse[] = [];
  filteredSousDirections: SousDirectionResponse[] = [];
  directionsGenerales: DirectionGeneraleDropdown[] = [];
  directions: DirectionDropdown[] = [];
  
  loading = true;
  error: string | null = null;
  searchTerm = '';
  
  selectedDgId: number | null = null;
  selectedDirectionId: number | null = null;
  
  showDeleteModal = false;
  selectedSousDirection: SousDirectionResponse | null = null;

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.loading = true;
    this.cdr.markForCheck();
    
    forkJoin({
      dgs: this.dgService.getForDropdown(),
      sds: this.sousDirectionService.getAll()
    }).subscribe({
      next: (result) => {
        this.directionsGenerales = result.dgs;
        this.sousDirections = result.sds || [];
        this.filteredSousDirections = [...this.sousDirections];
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

  onFilterByDG(dgId: string): void {
    this.selectedDgId = dgId ? +dgId : null;
    this.selectedDirectionId = null;
    this.directions = [];
    this.cdr.markForCheck();
    
    if (this.selectedDgId) {
      this.directionService.getDropdownByDG(this.selectedDgId).subscribe({
        next: (dirs) => {
          this.directions = dirs;
          this.cdr.markForCheck();
        },
        error: (err) => {
          console.error('Erreur chargement directions:', err);
          this.directions = [];
          this.cdr.markForCheck();
        }
      });
    }
    
    this.applyFilter();
  }

  onFilterByDirection(directionId: string): void {
    this.selectedDirectionId = directionId ? +directionId : null;
    this.applyFilter();
  }

  onSearch(term: string): void {
    this.searchTerm = term;
    this.applyFilter();
  }

  applyFilter(): void {
    let result = [...this.sousDirections];
    
    if (this.selectedDgId) {
      result = result.filter(sd => sd.directionGeneraleId === this.selectedDgId);
    }
    
    if (this.selectedDirectionId) {
      result = result.filter(sd => sd.directionId === this.selectedDirectionId);
    }
    
    if (this.searchTerm) {
      const lowerTerm = this.searchTerm.toLowerCase();
      result = result.filter(sd => 
        sd?.code?.toLowerCase().includes(lowerTerm) ||
        sd?.nom?.toLowerCase().includes(lowerTerm) ||
        sd?.directionGeneraleNom?.toLowerCase().includes(lowerTerm) ||
        sd?.directionNom?.toLowerCase().includes(lowerTerm)
      );
    }
    
    this.filteredSousDirections = result;
    this.cdr.markForCheck();
  }

  getRattachementDisplay(sd: SousDirectionResponse): string {
    return getRattachementDisplay(sd);
  }

  toggleActif(sousDirection: SousDirectionResponse): void {
    if (!sousDirection?.id) return;
    
    const ancienEtat = sousDirection.actif;
    sousDirection.actif = !sousDirection.actif;
    this.cdr.markForCheck();
    
    const action = sousDirection.actif ? 'activer' : 'desactiver';
    
    this.sousDirectionService[action](sousDirection.id).subscribe({
      next: () => {
        console.log('Statut changé');
      },
      error: () => {
        sousDirection.actif = ancienEtat;
        this.cdr.markForCheck();
        alert('خطأ في تغيير الحالة');
      }
    });
  }

  confirmDelete(sousDirection: SousDirectionResponse): void {
    this.selectedSousDirection = sousDirection;
    this.showDeleteModal = true;
    this.cdr.markForCheck();
  }

  closeModal(): void {
    this.showDeleteModal = false;
    this.selectedSousDirection = null;
    this.cdr.markForCheck();
  }

  deleteConfirmed(): void {
    if (!this.selectedSousDirection?.id) return;
    
    this.sousDirectionService.delete(this.selectedSousDirection.id).subscribe({
      next: () => {
        this.sousDirections = this.sousDirections.filter(sd => sd.id !== this.selectedSousDirection!.id);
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