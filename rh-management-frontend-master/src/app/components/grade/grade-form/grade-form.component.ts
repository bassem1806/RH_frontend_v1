// src/app/components/grade/grade-form/grade-form.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { GradeService } from '../../../services/grade.service';
import { Grade, GradeRequest, TypeGrade, TypeGradeLabels } from '../../../models/grade.model';

@Component({
  selector: 'app-grade-form',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatSnackBarModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './grade-form.component.html',
  styleUrls: ['./grade-form.component.css']
})
export class GradeFormComponent implements OnInit {
  gradeForm!: FormGroup;
  isEditMode = false;
  gradeId?: number;
  loading = false;
  
  typeGrades = Object.values(TypeGrade);
  typeGradeLabels = TypeGradeLabels;

  constructor(
    private fb: FormBuilder,
    private gradeService: GradeService,
    private route: ActivatedRoute,
    private router: Router,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.initForm();
    
    this.gradeId = Number(this.route.snapshot.paramMap.get('id'));
    if (this.gradeId) {
      this.isEditMode = true;
      this.loadGrade(this.gradeId);
    }
  }

  initForm(): void {
    this.gradeForm = this.fb.group({
      code: ['', [Validators.required, Validators.maxLength(20)]],
      libelle: ['', [Validators.required, Validators.maxLength(100)]],
      typeGrade: [TypeGrade.CIVIL, Validators.required],
      niveauHierarchique: [1, [Validators.required, Validators.min(1), Validators.max(20)]],
      description: ['']
    });
  }

  loadGrade(id: number): void {
    this.loading = true;
    this.gradeService.getById(id).subscribe({
      next: (grade) => {
        this.gradeForm.patchValue(grade);
        this.loading = false;
      },
      error: (err) => {
        console.error('Erreur chargement grade:', err);
        this.snackBar.open('خطأ في تحميل الدرجة', 'إغلاق', { duration: 3000 });
        this.loading = false;
      }
    });
  }

  onSubmit(): void {
    if (this.gradeForm.invalid) {
      this.gradeForm.markAllAsTouched();
      return;
    }

    const gradeRequest: GradeRequest = this.gradeForm.value;
    this.loading = true;

    if (this.isEditMode && this.gradeId) {
      this.gradeService.update(this.gradeId, gradeRequest).subscribe({
        next: () => {
          this.snackBar.open('تم تحديث الدرجة بنجاح', 'إغلاق', { duration: 3000 });
          this.router.navigate(['/grades']);
        },
        error: (err) => {
          console.error('Erreur mise à jour:', err);
          this.snackBar.open('خطأ في تحديث الدرجة', 'إغلاق', { duration: 3000 });
          this.loading = false;
        }
      });
    } else {
      this.gradeService.create(gradeRequest).subscribe({
        next: () => {
          this.snackBar.open('تم إنشاء الدرجة بنجاح', 'إغلاق', { duration: 3000 });
          this.router.navigate(['/grades']);
        },
        error: (err) => {
          console.error('Erreur création:', err);
          this.snackBar.open('خطأ في إنشاء الدرجة', 'إغلاق', { duration: 3000 });
          this.loading = false;
        }
      });
    }
  }

  onCancel(): void {
    this.router.navigate(['/grades']);
  }
}