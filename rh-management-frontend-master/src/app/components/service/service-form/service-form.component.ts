import { Component, OnInit, inject, ChangeDetectorRef, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ServiceService } from '../../../services/service.service';
import { DirectionGeneraleService } from '../../../services/direction-generale.service';
import { DirectionService } from '../../../services/direction.service';
import { SousDirectionService } from '../../../services/sous-direction.service';
import { ServiceRequest, ServiceResponse, TypeRattachementService, TypeRattachementServiceLabels } from '../../../models/service.model';
import { DirectionGeneraleDropdown } from '../../../models/direction-generale.model';
import { DirectionDropdown } from '../../../models/direction.model';
import { SousDirectionDropdown } from '../../../models/sous-direction.model';

@Component({
  selector: 'app-service-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './service-form.component.html',
  styleUrls: ['./service-form.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ServiceFormComponent implements OnInit {
  
  private fb = inject(FormBuilder);
  private serviceService = inject(ServiceService);
  private dgService = inject(DirectionGeneraleService);
  private directionService = inject(DirectionService);
  private sousDirectionService = inject(SousDirectionService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private cdr = inject(ChangeDetectorRef);
  
  TypeRattachementService = TypeRattachementService;
  TypeRattachementServiceLabels = TypeRattachementServiceLabels;
  
  form!: FormGroup;
  isEditMode = false;
  serviceId?: number;
  loading = false;
  saving = false;
  error: string | null = null;
  
  // Listes pour dropdowns
  directionsGenerales: DirectionGeneraleDropdown[] = [];
  directions: DirectionDropdown[] = [];
  sousDirections: SousDirectionDropdown[] = [];

  ngOnInit(): void {
    this.initForm();
    this.loadInitialData();
  }

  initForm(): void {
    this.form = this.fb.group({
      code: ['', [Validators.required, Validators.maxLength(10)]],
      nom: ['', [Validators.required, Validators.maxLength(100)]],
      description: [''],
      localisation: [''],
      typeRattachement: [TypeRattachementService.SOUS_DIRECTION, Validators.required],
      directionGeneraleDirectId: [null],
      directionId: [null],
      sousDirectionId: [null],
      responsableId: [null]
    });
    
    // Gestion des changements de type de rattachement
    this.form.get('typeRattachement')?.valueChanges.subscribe(type => {
      this.updateValidators(type);
      this.resetRattachementFields();
      this.cdr.markForCheck();
    });
    
    // Gestion des changements de DG
    this.form.get('directionGeneraleDirectId')?.valueChanges.subscribe(value => {
      if (value !== null && typeof value === 'string') {
        this.form.get('directionGeneraleDirectId')?.setValue(Number(value), { emitEvent: false });
      }
      const dgId = this.form.get('directionGeneraleDirectId')?.value;
      if (dgId && this.form.get('typeRattachement')?.value !== TypeRattachementService.DIRECTION_GENERALE) {
        this.loadDirections(dgId);
      }
    });
    
    // Gestion des changements de Direction
    this.form.get('directionId')?.valueChanges.subscribe(value => {
      if (value !== null && typeof value === 'string') {
        this.form.get('directionId')?.setValue(Number(value), { emitEvent: false });
      }
      const dirId = this.form.get('directionId')?.value;
      if (dirId && this.form.get('typeRattachement')?.value === TypeRattachementService.SOUS_DIRECTION) {
        this.loadSousDirections(dirId);
      }
    });
    
    // Gestion des changements de SousDirection
    this.form.get('sousDirectionId')?.valueChanges.subscribe(value => {
      if (value !== null && typeof value === 'string') {
        this.form.get('sousDirectionId')?.setValue(Number(value), { emitEvent: false });
      }
    });
  }

  updateValidators(type: TypeRattachementService): void {
    // Reset tous les validators
    this.form.get('directionGeneraleDirectId')?.clearValidators();
    this.form.get('directionId')?.clearValidators();
    this.form.get('sousDirectionId')?.clearValidators();
    
    // Appliquer selon le type
    switch (type) {
      case TypeRattachementService.DIRECTION_GENERALE:
        this.form.get('directionGeneraleDirectId')?.setValidators(Validators.required);
        break;
      case TypeRattachementService.DIRECTION:
        this.form.get('directionGeneraleDirectId')?.setValidators(Validators.required);
        this.form.get('directionId')?.setValidators(Validators.required);
        break;
      case TypeRattachementService.SOUS_DIRECTION:
        this.form.get('directionGeneraleDirectId')?.setValidators(Validators.required);
        this.form.get('directionId')?.setValidators(Validators.required);
        this.form.get('sousDirectionId')?.setValidators(Validators.required);
        break;
    }
    
    this.form.get('directionGeneraleDirectId')?.updateValueAndValidity();
    this.form.get('directionId')?.updateValueAndValidity();
    this.form.get('sousDirectionId')?.updateValueAndValidity();
  }

  resetRattachementFields(): void {
    this.form.get('directionGeneraleDirectId')?.setValue(null);
    this.form.get('directionId')?.setValue(null);
    this.form.get('sousDirectionId')?.setValue(null);
    this.directions = [];
    this.sousDirections = [];
  }

  loadInitialData(): void {
    this.loading = true;
    
    const id = this.route.snapshot.paramMap.get('id');
    
    if (id) {
      this.isEditMode = true;
      this.serviceId = +id;
      
      // Charger DG + Service
      this.dgService.getForDropdown().subscribe({
        next: (dgs) => {
          this.directionsGenerales = dgs;
          this.loadServiceForEdit(+id);
        },
        error: () => {
          this.error = 'خطأ في تحميل الإدارات العامة';
          this.loading = false;
          this.cdr.markForCheck();
        }
      });
    } else {
      // Mode création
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

  loadServiceForEdit(id: number): void {
    this.serviceService.getById(id).subscribe({
      next: (service) => {
        // Charger les données en cascade selon le type
        this.loadCascadeData(service).then(() => {
          this.patchFormValues(service);
          this.loading = false;
          this.cdr.markForCheck();
        });
      },
      error: () => {
        this.error = 'خطأ في تحميل البيانات';
        this.loading = false;
        this.cdr.markForCheck();
      }
    });
  }

  async loadCascadeData(service: ServiceResponse): Promise<void> {
    if (service.directionGeneraleDirectId) {
      await this.loadDirectionsAsync(service.directionGeneraleDirectId);
    }
    if (service.directionId) {
      await this.loadSousDirectionsAsync(service.directionId);
    }
  }

  loadDirections(dgId: number): void {
    this.directionService.getDropdownByDG(dgId).subscribe({
      next: (dirs) => {
        this.directions = dirs;
        this.cdr.markForCheck();
      },
      error: () => {
        this.directions = [];
        this.cdr.markForCheck();
      }
    });
  }

  loadDirectionsAsync(dgId: number): Promise<void> {
    return new Promise((resolve) => {
      this.directionService.getDropdownByDG(dgId).subscribe({
        next: (dirs) => {
          this.directions = dirs;
          resolve();
        },
        error: () => {
          this.directions = [];
          resolve();
        }
      });
    });
  }

  loadSousDirections(directionId: number): void {
    this.sousDirectionService.getDropdownByDirection(directionId).subscribe({
      next: (sds) => {
        this.sousDirections = sds;
        this.cdr.markForCheck();
      },
      error: () => {
        this.sousDirections = [];
        this.cdr.markForCheck();
      }
    });
  }

  loadSousDirectionsAsync(directionId: number): Promise<void> {
    return new Promise((resolve) => {
      this.sousDirectionService.getDropdownByDirection(directionId).subscribe({
        next: (sds) => {
          this.sousDirections = sds;
          resolve();
        },
        error: () => {
          this.sousDirections = [];
          resolve();
        }
      });
    });
  }

  patchFormValues(service: ServiceResponse): void {
    this.form.patchValue({
      code: service.code,
      nom: service.nom,
      description: service.description,
      localisation: service.localisation,
      typeRattachement: service.typeRattachement,
      directionGeneraleDirectId: service.directionGeneraleDirectId,
      directionId: service.directionId,
      sousDirectionId: service.sousDirectionId,
      responsableId: service.responsableId
    });
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.markFormGroupTouched(this.form);
      return;
    }
    
    this.saving = true;
    this.cdr.markForCheck();
    
    const formValue = this.form.value;
    
    // Construire la requête avec seulement le champ pertinent selon le type
    const request: ServiceRequest = {
      code: formValue.code,
      nom: formValue.nom,
      description: formValue.description,
      localisation: formValue.localisation,
      typeRattachement: formValue.typeRattachement,
      responsableId: formValue.responsableId || null
    };
    
    // Ajouter seulement le champ de rattachement pertinent
    switch (formValue.typeRattachement) {
      case TypeRattachementService.DIRECTION_GENERALE:
        request.directionGeneraleDirectId = Number(formValue.directionGeneraleDirectId);
        break;
      case TypeRattachementService.DIRECTION:
        request.directionGeneraleDirectId = Number(formValue.directionGeneraleDirectId);
        request.directionId = Number(formValue.directionId);
        break;
      case TypeRattachementService.SOUS_DIRECTION:
        request.directionGeneraleDirectId = Number(formValue.directionGeneraleDirectId);
        request.directionId = Number(formValue.directionId);
        request.sousDirectionId = Number(formValue.sousDirectionId);
        break;
    }
    
    console.log('Request:', request);
    
    const operation = this.isEditMode && this.serviceId
      ? this.serviceService.update(this.serviceId, request)
      : this.serviceService.create(request);
    
    operation.subscribe({
      next: () => {
        this.router.navigate(['/services']);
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
    this.router.navigate(['/services']);
  }
}