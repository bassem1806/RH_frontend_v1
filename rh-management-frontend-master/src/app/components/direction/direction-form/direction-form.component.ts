import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { DirectionService } from '../../../services/direction.service';
import { DirectionGeneraleService } from '../../../services/direction-generale.service';
import { DirectionRequest } from '../../../models/direction.model';
import { DirectionGeneraleDropdown } from '../../../models/direction-generale.model';

@Component({
  selector: 'app-direction-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './direction-form.component.html',
  styleUrls: ['./direction-form.component.css']
})
export class DirectionFormComponent implements OnInit {
  
  private fb = inject(FormBuilder);
  private directionService = inject(DirectionService);
  private dgService = inject(DirectionGeneraleService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  
  form!: FormGroup;
  isEditMode = false;
  directionId?: number;
  loading = false;
  error: string | null = null;
  
  directionsGenerales: DirectionGeneraleDropdown[] = [];

  ngOnInit(): void {
    this.initForm();
    this.loadDGs();
    
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditMode = true;
      this.directionId = +id;
      this.loadDirection(+id);
    }
  }

  initForm(): void {
    this.form = this.fb.group({
      code: ['', [Validators.required, Validators.maxLength(10)]],
      nom: ['', [Validators.required, Validators.maxLength(100)]],
      description: [''],
      directionGeneraleId: [null, [Validators.required]] // ← Obligatoire
    });
  }

  loadDGs(): void {
    this.dgService.getForDropdown().subscribe({
      next: (dgs) => {
        this.directionsGenerales = dgs;
      },
      error: () => {
        this.error = '⚠️ خطأ في تحميل الإدارات العامة';
      }
    });
  }

  loadDirection(id: number): void {
    this.loading = true;
    this.directionService.getById(id).subscribe({
      next: (direction) => {
        this.form.patchValue({
          code: direction.code,
          nom: direction.nom,
          description: direction.description,
          directionGeneraleId: direction.directionGeneraleId
        });
        this.loading = false;
      },
      error: () => {
        this.error = '⚠️ خطأ في تحميل البيانات';
        this.loading = false;
      }
    });
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.markAllAsTouched();
      return;
    }

    this.loading = true;
    const request: DirectionRequest = this.form.value;

    const action = this.isEditMode 
      ? this.directionService.update(this.directionId!, request)
      : this.directionService.create(request);

    action.subscribe({
      next: () => {
        this.router.navigate(['/directions']);
      },
      error: (err) => {
        this.error = this.isEditMode ? '⚠️ خطأ في التعديل' : '⚠️ خطأ في الإضافة';
        this.loading = false;
      }
    });
  }

  markAllAsTouched(): void {
    Object.keys(this.form.controls).forEach(key => {
      this.form.get(key)?.markAsTouched();
    });
  }

  get code() { return this.form.get('code'); }
  get nom() { return this.form.get('nom'); }
  get directionGeneraleId() { return this.form.get('directionGeneraleId'); }
}