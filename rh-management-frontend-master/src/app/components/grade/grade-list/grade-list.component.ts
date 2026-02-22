import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { GradeService } from '../../../services/grade.service';
import { GradeResponse, TypeGrade, TypeGradeLabels } from '../../../models/grade.model';

@Component({
  selector: 'app-grade-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './grade-list.component.html',
  styleUrls: ['./grade-list.component.css']
})
export class GradeListComponent implements OnInit {
  // Données
  grades: GradeResponse[] = [];
  filteredGrades: GradeResponse[] = [];
  
  // Filtres
  selectedType: string = '';
  searchTerm: string = '';
  
  // États
  loading = false;
  error: string | null = null;
  
  // Modal suppression
  showDeleteModal = false;
  deleteGrade: GradeResponse | null = null;

  // Labels pour template
  TypeGradeLabels = TypeGradeLabels;

  constructor(
    private gradeService: GradeService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.loading = true;
    this.error = null;
    
    this.gradeService.getAll().subscribe({
      next: (data) => {
        this.grades = data;
        this.applyFilters();
        this.loading = false;
      },
      error: (err) => {
        console.error('Erreur chargement grades:', err);
        this.error = 'خطأ في تحميل الدرجات';
        this.loading = false;
      }
    });
  }

  applyFilters(): void {
    let result = this.grades;

    if (this.selectedType) {
      result = result.filter(g => g.typeGrade === this.selectedType);
    }

    if (this.searchTerm) {
      const term = this.searchTerm.toLowerCase();
      result = result.filter(g => 
        g.code.toLowerCase().includes(term) || 
        g.libelle.toLowerCase().includes(term)
      );
    }

    this.filteredGrades = result;
  }

  onSearch(value: string): void {
    this.searchTerm = value;
    this.applyFilters();
  }

  onFilterByType(value: string): void {
    this.selectedType = value;
    this.applyFilters();
  }

  toggleActif(grade: GradeResponse): void {
    this.gradeService.toggleActif(grade.id).subscribe({
      next: (updated) => {
        grade.actif = updated.actif;
        this.cdr.markForCheck();
      },
      error: (err) => {
        console.error('Erreur toggle:', err);
      }
    });
  }

  confirmDelete(grade: GradeResponse): void {
    this.deleteGrade = grade;
    this.showDeleteModal = true;
    this.cdr.detectChanges(); // Force immédiat
  }

  closeModal(): void {
    this.showDeleteModal = false;
    this.deleteGrade = null;
    this.cdr.markForCheck();
  }

  deleteConfirmed(): void {
    if (this.deleteGrade) {
      this.gradeService.delete(this.deleteGrade.id).subscribe({
        next: () => {
          this.grades = this.grades.filter(g => g.id !== this.deleteGrade?.id);
          this.applyFilters();
          this.closeModal();
        },
        error: (err) => {
          console.error('Erreur suppression:', err);
        }
      });
    }
  }

  getTypeGradeLabel(type: TypeGrade | undefined): string {
    if (!type) return '';
    return TypeGradeLabels[type];
  }
}