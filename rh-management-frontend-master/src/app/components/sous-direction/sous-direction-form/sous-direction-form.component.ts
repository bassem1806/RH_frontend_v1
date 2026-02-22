import { Component, OnInit, inject, ChangeDetectorRef, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { SousDirectionService } from '../../../services/sous-direction.service';
import { DirectionGeneraleService } from '../../../services/direction-generale.service';
import { DirectionService } from '../../../services/direction.service';
import { SousDirectionRequest, SousDirectionResponse, TypeRattachementSousDirection, TypeRattachementLabels } from '../../../models/sous-direction.model';
import { DirectionGeneraleDropdown } from '../../../models/direction-generale.model';
import { DirectionDropdown } from '../../../models/direction.model';
import { forkJoin, of } from 'rxjs';
import { switchMap, catchError } from 'rxjs/operators';

@Component({
  selector: 'app-sous-direction-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './sous-direction-form.component.html',
  styleUrls: ['./sous-direction-form.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SousDirectionFormComponent implements OnInit {
  
  private fb = inject(FormBuilder);
  private sousDirectionService = inject(SousDirectionService);
  private dgService = inject(DirectionGeneraleService);
  private directionService = inject(DirectionService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private cdr = inject(ChangeDetectorRef);
  
  TypeRattachementSousDirection = TypeRattachementSousDirection;
  TypeRattachementLabels = TypeRattachementLabels;
  
  form!: FormGroup;
  isEditMode = false;
  sousDirectionId?: number;
  loading = false;
  saving = false;
  error: string | null = null;
  
  directionsGenerales: DirectionGeneraleDropdown[] = [];
  directions: DirectionDropdown[] = [];

  ngOnInit(): void {
    this.initForm();
    this.loadInitialData();
  }

 initForm(): void {
  this.form = this.fb.group({
    code: ['', [Validators.required, Validators.maxLength(20)]],
    nom: ['', [Validators.required, Validators.maxLength(100)]],
    description: [''],
    typeRattachement: [TypeRattachementSousDirection.DIRECTION, Validators.required],
    directionGeneraleDirectId: [null, Validators.required], // ← CORRIGÉ
    directionId: [null]
  });
  
  // Écouter les changements de type de rattachement
  this.form.get('typeRattachement')?.valueChanges.subscribe(type => {
    if (type === TypeRattachementSousDirection.DIRECTION_GENERALE) {
      this.form.get('directionId')?.setValue(null);
      this.form.get('directionId')?.clearValidators();
    } else {
      this.form.get('directionId')?.setValidators(Validators.required);
    }
    this.form.get('directionId')?.updateValueAndValidity();
    this.cdr.markForCheck();
  });
  
  // Écouter les changements de DG
  this.form.get('directionGeneraleDirectId')?.valueChanges.subscribe(value => { // ← CORRIGÉ
    // Forcer la conversion en number si c'est une string
    if (value !== null && value !== undefined && typeof value === 'string') {
      const numValue = Number(value);
      this.form.get('directionGeneraleDirectId')?.setValue(numValue, { emitEvent: false }); // ← CORRIGÉ
    }
    
    const dgId = this.form.get('directionGeneraleDirectId')?.value; // ← CORRIGÉ
    if (dgId) {
      this.loadDirections(dgId);
      if (!this.isEditMode || this.loading) {
        this.form.get('directionId')?.setValue(null);
      }
    } else {
      this.directions = [];
      this.form.get('directionId')?.setValue(null);
      this.cdr.markForCheck();
    }
  });

  // Écouter les changements de direction
  this.form.get('directionId')?.valueChanges.subscribe(value => {
    if (value !== null && value !== undefined && typeof value === 'string') {
      const numValue = Number(value);
      this.form.get('directionId')?.setValue(numValue, { emitEvent: false });
    }
  });
}

  loadInitialData(): void {
    this.loading = true;
    
    // Charger les DG et vérifier si mode édition
    const id = this.route.snapshot.paramMap.get('id');
    
    if (id) {
      this.isEditMode = true;
      this.sousDirectionId = +id;
      
      // Charger DG + SousDirection en parallèle
      forkJoin({
        dgs: this.dgService.getForDropdown(),
        sd: this.sousDirectionService.getById(+id)
      }).subscribe({
        next: (result) => {
          this.directionsGenerales = result.dgs;
          const sd = result.sd;
          
          // Si rattachement via Direction, charger les directions d'abord
          if (sd.typeRattachement === TypeRattachementSousDirection.DIRECTION && sd.directionGeneraleId) {
            this.directionService.getDropdownByDG(sd.directionGeneraleId).subscribe({
              next: (dirs) => {
                this.directions = dirs;
                this.patchFormValues(sd);
                this.loading = false;
                this.cdr.markForCheck();
              },
              error: () => {
                this.directions = [];
                this.patchFormValues(sd);
                this.loading = false;
                this.cdr.markForCheck();
              }
            });
          } else {
            this.patchFormValues(sd);
            this.loading = false;
            this.cdr.markForCheck();
          }
        },
        error: () => {
          this.error = 'خطأ في تحميل البيانات';
          this.loading = false;
          this.cdr.markForCheck();
        }
      });
    } else {
      // Mode création - charger seulement les DG
      this.dgService.getForDropdown().subscribe({
        next: (dgs) => {
          this.directionsGenerales = dgs;
          this.loading = false;
          this.cdr.markForCheck();
        },
        error: () => {
          this.error = 'خطأ في تحميل الإدارات العامة';
          this.loading = false;
          this.cdr.markForCheck();
        }
      });
    }
  }

patchFormValues(sd: SousDirectionResponse): void {
  this.form.patchValue({
    code: sd.code,
    nom: sd.nom,
    description: sd.description,
    typeRattachement: sd.typeRattachement,
    directionGeneraleDirectId: sd.directionGeneraleId, // ← CORRIGÉ: mapper directionGeneraleId vers directionGeneraleDirectId
    directionId: sd.directionId
  });
}

  loadDirections(dgId: number): void {
    this.directionService.getDropdownByDG(dgId).subscribe({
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

  // src/app/components/sous-direction/sous-direction-form/sous-direction-form.component.ts

onSubmit(): void {
  if (this.form.invalid) {
    this.markFormGroupTouched(this.form);
    return;
  }
  
  this.saving = true;
  this.cdr.markForCheck();
  
  const formValue = this.form.value;
  
  // CONVERSION EXPLICITE
  const request: SousDirectionRequest = {
    code: formValue.code,
    nom: formValue.nom,
    description: formValue.description,
    typeRattachement: formValue.typeRattachement,
    directionGeneraleDirectId: parseInt(formValue.directionGeneraleDirectId, 10), // ← CORRIGÉ
    directionId: formValue.typeRattachement === TypeRattachementSousDirection.DIRECTION_GENERALE 
      ? null 
      : (formValue.directionId ? parseInt(formValue.directionId, 10) : null)
  };
  
  console.log('=== DEBUG ON SUBMIT ===');
  console.log('Request:', request);
  
  const operation = this.isEditMode && this.sousDirectionId
    ? this.sousDirectionService.update(this.sousDirectionId, request)
    : this.sousDirectionService.create(request);
  
  operation.subscribe({
    next: () => {
      this.router.navigate(['/sous-directions']);
    },
    error: (err) => {
      this.saving = false;
      console.error('Erreur:', err);
      this.error = err.error?.message || 'خطأ في حفظ البيانات';
      this.cdr.markForCheck();
    }
  });
}

  markFormGroupTouched(formGroup: FormGroup): void {
    Object.values(formGroup.controls).forEach(control => {
      control.markAsTouched();
      if ((control as any).controls) {
        this.markFormGroupTouched(control as FormGroup);
      }
    });
  }

  onCancel(): void {
    this.router.navigate(['/sous-directions']);
  }
}