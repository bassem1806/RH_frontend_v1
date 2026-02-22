import { Component, inject, ChangeDetectorRef, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { DirectionGeneraleService } from '../../../services/direction-generale.service';
import { DirectionGeneraleResponse } from '../../../models/direction-generale.model';

@Component({
  selector: 'app-direction-generale-list',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './direction-generale-list.component.html',
  styleUrls: ['./direction-generale-list.component.css']
})
export class DirectionGeneraleListComponent implements AfterViewInit {
  
  private directionGeneraleService = inject(DirectionGeneraleService);
  private cdr = inject(ChangeDetectorRef);
  
  directionsGenerales: DirectionGeneraleResponse[] = [];
  filteredDirections: DirectionGeneraleResponse[] = [];
  
  loading = true; // ← Commencer à true
  error: string | null = null;
  searchTerm = '';
  
  showDeleteModal = false;
  selectedDg: DirectionGeneraleResponse | null = null;

  // Utiliser AfterViewInit au lieu de OnInit
  ngAfterViewInit(): void {
    // Petit délai pour s'assurer que le DOM est prêt
    setTimeout(() => {
      this.loadData();
    }, 0);
  }

  loadData(): void {
    this.loading = true;
    this.error = null;
    
    this.directionGeneraleService.getAll().subscribe({
      next: (data) => {
        this.directionsGenerales = data || []; // ← Protection contre null
        this.filteredDirections = [...this.directionsGenerales];
        this.loading = false;
        this.cdr.detectChanges(); // ← Forcer le rafraîchissement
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
    if (!term) {
      this.filteredDirections = [...this.directionsGenerales];
      return;
    }
    
    const lowerTerm = term.toLowerCase();
    this.filteredDirections = this.directionsGenerales.filter(dg => 
      dg?.code?.toLowerCase().includes(lowerTerm) ||
      dg?.nom?.toLowerCase().includes(lowerTerm)
    );
  }

 toggleActif(dg: DirectionGeneraleResponse): void {
  if (!dg?.id) return;
  
  // Sauvegarder l'ancien état
  const ancienEtat = dg.actif;
  
  // Changer localement immédiatement (optimiste)
  dg.actif = !dg.actif;
  this.cdr.detectChanges();
  
  const action = dg.actif ? 'activer' : 'desactiver';
  
  this.directionGeneraleService[action](dg.id).subscribe({
    next: (updated) => {
      // Le backend retourne null, mais on garde notre changement local
      // Pas besoin de faire quoi que ce soit
      console.log('Statut changé avec succès');
    },
    error: (err) => {
      // En cas d'erreur, revenir à l'état précédent
      dg.actif = ancienEtat;
      this.cdr.detectChanges();
      alert('خطأ في تغيير الحالة');
    }
  });
}

  confirmDelete(dg: DirectionGeneraleResponse): void {
    this.selectedDg = dg;
    this.showDeleteModal = true;
  }

  closeModal(): void {
    this.showDeleteModal = false;
    this.selectedDg = null;
  }

  deleteConfirmed(): void {
    if (!this.selectedDg?.id) return;
    
    this.directionGeneraleService.delete(this.selectedDg.id).subscribe({
      next: () => {
        this.directionsGenerales = this.directionsGenerales.filter(d => d.id !== this.selectedDg!.id);
        this.onSearch(this.searchTerm);
        this.closeModal();
      },
      error: (err) => {
        alert('خطأ في الحذف');
        this.closeModal();
      }
    });
  }
}