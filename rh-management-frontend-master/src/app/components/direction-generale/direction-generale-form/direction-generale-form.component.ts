import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { DirectionGeneraleService } from '../../../services/direction-generale.service';
import { DirectionGeneraleRequest } from '../../../models/direction-generale.model';

@Component({
  selector: 'app-direction-generale-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './direction-generale-form.component.html',
  styleUrls: ['./direction-generale-form.component.css']
})
export class DirectionGeneraleFormComponent implements OnInit {
  
  private fb = inject(FormBuilder);
  private dgService = inject(DirectionGeneraleService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  
  form!: FormGroup;
  isEditMode = false;
  dgId?: number;
  loading = false;
  error: string | null = null;

  ngOnInit(): void {
    this.initForm();
    
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditMode = true;
      this.dgId = +id;
      this.loadDg(+id);
    }
  }

  initForm(): void {
    this.form = this.fb.group({
      code: ['', [Validators.required, Validators.maxLength(10)]],
      nom: ['', [Validators.required, Validators.maxLength(100)]],
      description: ['']
    });
  }

  loadDg(id: number): void {
    this.loading = true;
    this.dgService.getById(id).subscribe({
      next: (dg) => {
        this.form.patchValue(dg);
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Erreur lors du chargement';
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
    const request: DirectionGeneraleRequest = this.form.value;

    const action = this.isEditMode 
      ? this.dgService.update(this.dgId!, request)
      : this.dgService.create(request);

    action.subscribe({
      next: () => {
        this.router.navigate(['/directions-generales']);
      },
      error: (err) => {
        this.error = this.isEditMode ? 'Erreur lors de la modification' : 'Erreur lors de la création';
        this.loading = false;
        console.error(err);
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
}