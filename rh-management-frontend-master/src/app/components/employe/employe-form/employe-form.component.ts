import { Component, OnInit, inject, ChangeDetectorRef, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { EmployeService } from '../../../services/employe.service';
import { DirectionGeneraleService } from '../../../services/direction-generale.service';
import { DirectionService } from '../../../services/direction.service';
import { SousDirectionService } from '../../../services/sous-direction.service';
import { ServiceService } from '../../../services/service.service';
import { GradeService } from '../../../services/grade.service';
import { GradeDropdown, TypeGrade } from '../../../models/grade.model';
import { 
  EmployeRequest, 
  EmployeResponse, 
  NiveauRattachementEmploye, 
  NiveauRattachementLabels, 
  Fonction,
  FonctionLabels,
  EmployeSimple,
  getEmployeDisplay
} from '../../../models/employe.model';
import { DirectionGeneraleDropdown } from '../../../models/direction-generale.model';
import { DirectionDropdown } from '../../../models/direction.model';
import { SousDirectionDropdown } from '../../../models/sous-direction.model';
import { ServiceDropdown } from '../../../models/service.model';

@Component({
  selector: 'app-employe-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './employe-form.component.html',
  styleUrls: ['./employe-form.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class EmployeFormComponent implements OnInit {
  
  private fb = inject(FormBuilder);
  private employeService = inject(EmployeService);
  private dgService = inject(DirectionGeneraleService);
  private directionService = inject(DirectionService);
  private sousDirectionService = inject(SousDirectionService);
  private serviceService = inject(ServiceService);
  private gradeService = inject(GradeService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private cdr = inject(ChangeDetectorRef);
  
  // Enums exposés au template
  NiveauRattachementEmploye = NiveauRattachementEmploye;
  NiveauRattachementLabels = NiveauRattachementLabels;
  Fonction = Fonction;
  FonctionLabels = FonctionLabels;
  
  // Liste des fonctions pour les radio buttons
  fonctionsList = Object.values(Fonction);
  
  form!: FormGroup;
  isEditMode = false;
  employeId?: number;
  loading = false;
  saving = false;
  error: string | null = null;
  
  // Données des listes déroulantes
  directionsGenerales: DirectionGeneraleDropdown[] = [];
  directions: DirectionDropdown[] = [];
  sousDirections: SousDirectionDropdown[] = [];
  services: ServiceDropdown[] = [];
  gradesCivil: GradeDropdown[] = [];
  gradesMilitaire: GradeDropdown[] = [];
  
  // Managers
  managers: EmployeSimple[] = [];
  
  // Photo
  selectedFile: File | null = null;
  photoPreview: string | null = null;

  ngOnInit(): void {
    this.initForm();
    this.loadInitialData();
  }

  initForm(): void {
    this.form = this.fb.group({
      // Identité
      nom: ['', [Validators.required, Validators.maxLength(50)]],
      prenom: ['', [Validators.required, Validators.maxLength(50)]],
      dateNaissance: ['', Validators.required],
      cin: ['', [Validators.required, Validators.maxLength(20)]],
      cnrps: ['', [Validators.required, Validators.maxLength(50)]],
      telephone: ['', Validators.maxLength(20)],
      adresse: ['', Validators.maxLength(255)],
      photoUrl: [''],
      dateEmbauche: ['', Validators.required],
      
      // Rattachement
      niveauRattachement: [NiveauRattachementEmploye.SERVICE, Validators.required],
      directionGeneraleId: [null],
      directionId: [null],
      sousDirectionId: [null],
      serviceId: [null],
      
      // Grade et fonction
      gradeId: [null, Validators.required],
      fonction: [Fonction.EMPLOYE, Validators.required],
      
      // Managers
      managerId: [null],
      managerN2Id: [null]
    });
    
    this.setupFormListeners();
  }

  setupFormListeners(): void {
    // Changement de niveau de rattachement
    this.form.get('niveauRattachement')?.valueChanges.subscribe(niveau => {
      this.updateValidators(niveau);
      this.resetRattachementFields();
      this.cdr.markForCheck();
    });
    
    // Changement de fonction
    this.form.get('fonction')?.valueChanges.subscribe(() => {
      this.loadManagers();
      this.cdr.markForCheck();
    });
    
    // Cascade DG -> Direction -> SousDirection -> Service
    this.form.get('directionGeneraleId')?.valueChanges.subscribe(dgId => {
      if (dgId && this.needsDirection()) {
        this.loadDirections(dgId);
      }
      this.loadManagers();
    });
    
    this.form.get('directionId')?.valueChanges.subscribe(dirId => {
      if (dirId && this.needsSousDirection()) {
        this.loadSousDirections(dirId);
      }
      this.loadManagers();
    });
    
    this.form.get('sousDirectionId')?.valueChanges.subscribe(sdId => {
      if (sdId && this.needsService()) {
        this.loadServices(sdId);
      }
      this.loadManagers();
    });
    
    this.form.get('serviceId')?.valueChanges.subscribe(() => {
      this.loadManagers();
    });
  }

  // ═════════════════════════════════════════════════════════════════
  // VALIDATION CONDITIONNELLE
  // ═════════════════════════════════════════════════════════════════

  updateValidators(niveau: NiveauRattachementEmploye): void {
    this.form.get('directionGeneraleId')?.clearValidators();
    this.form.get('directionId')?.clearValidators();
    this.form.get('sousDirectionId')?.clearValidators();
    this.form.get('serviceId')?.clearValidators();
    
    switch (niveau) {
      case NiveauRattachementEmploye.DIRECTION_GENERALE:
        this.form.get('directionGeneraleId')?.setValidators(Validators.required);
        break;
      case NiveauRattachementEmploye.DIRECTION:
        this.form.get('directionGeneraleId')?.setValidators(Validators.required);
        this.form.get('directionId')?.setValidators(Validators.required);
        break;
      case NiveauRattachementEmploye.SOUS_DIRECTION:
        this.form.get('directionGeneraleId')?.setValidators(Validators.required);
        this.form.get('directionId')?.setValidators(Validators.required);
        this.form.get('sousDirectionId')?.setValidators(Validators.required);
        break;
      case NiveauRattachementEmploye.SERVICE:
        this.form.get('directionGeneraleId')?.setValidators(Validators.required);
        this.form.get('directionId')?.setValidators(Validators.required);
        this.form.get('sousDirectionId')?.setValidators(Validators.required);
        this.form.get('serviceId')?.setValidators(Validators.required);
        break;
    }
    
    this.form.get('directionGeneraleId')?.updateValueAndValidity();
    this.form.get('directionId')?.updateValueAndValidity();
    this.form.get('sousDirectionId')?.updateValueAndValidity();
    this.form.get('serviceId')?.updateValueAndValidity();
  }

  // ═════════════════════════════════════════════════════════════════
  // HELPERS
  // ═════════════════════════════════════════════════════════════════

  needsDirection(): boolean {
    const niveau = this.form.get('niveauRattachement')?.value;
    return niveau === NiveauRattachementEmploye.DIRECTION || 
           niveau === NiveauRattachementEmploye.SOUS_DIRECTION || 
           niveau === NiveauRattachementEmploye.SERVICE;
  }

  needsSousDirection(): boolean {
    const niveau = this.form.get('niveauRattachement')?.value;
    return niveau === NiveauRattachementEmploye.SOUS_DIRECTION || 
           niveau === NiveauRattachementEmploye.SERVICE;
  }

  needsService(): boolean {
    return this.form.get('niveauRattachement')?.value === NiveauRattachementEmploye.SERVICE;
  }

  getRequiredManagerType(): string {
    const fonction = this.form.get('fonction')?.value;
    switch (fonction) {
      case Fonction.DIRECTEUR: return 'المدير العام';
      case Fonction.SOUS_DIRECTEUR: return 'المدير';
      case Fonction.CHEF_SERVICE: return 'مدير المصلحة الفرعية';
      case Fonction.EMPLOYE: return 'رئيس المصلحة';
      default: return 'المدير المباشر';
    }
  }

  // ═════════════════════════════════════════════════════════════════
  // CHARGEMENT DES DONNÉES
  // ═════════════════════════════════════════════════════════════════

  loadInitialData(): void {
    this.loading = true;
    
    const id = this.route.snapshot.paramMap.get('id');
    
    forkJoin({
      dgs: this.dgService.getForDropdown(),
      gradesCivil: this.gradeService.getByTypeGrade(TypeGrade.CIVIL),
      gradesMilitaire: this.gradeService.getByTypeGrade(TypeGrade.MILITAIRE)
    }).subscribe({
      next: (result) => {
        this.directionsGenerales = result.dgs;
        this.gradesCivil = result.gradesCivil;
        this.gradesMilitaire = result.gradesMilitaire;
        
        if (id) {
          this.isEditMode = true;
          this.employeId = +id;
          this.loadEmployeForEdit(+id);
        } else {
          this.loading = false;
          this.cdr.markForCheck();
        }
      },
      error: (err) => {
        this.error = 'خطأ في تحميل البيانات';
        this.loading = false;
        this.cdr.markForCheck();
      }
    });
  }

  loadEmployeForEdit(id: number): void {
    this.employeService.getById(id).subscribe({
      next: (employe) => {
        this.loadCascadeData(employe).then(() => {
          this.patchFormValues(employe);
          this.loading = false;
          this.cdr.markForCheck();
        });
      },
      error: () => {
        this.error = 'خطأ في تحميل الموظف';
        this.loading = false;
        this.cdr.markForCheck();
      }
    });
  }

  async loadCascadeData(employe: EmployeResponse): Promise<void> {
    if (employe.directionGeneraleId && this.needsDirection()) {
      await this.loadDirectionsAsync(employe.directionGeneraleId);
    }
    if (employe.directionId && this.needsSousDirection()) {
      await this.loadSousDirectionsAsync(employe.directionId);
    }
    if (employe.sousDirectionId && this.needsService()) {
      await this.loadServicesAsync(employe.sousDirectionId);
    }
    await this.loadManagersAsync();
  }

  loadDirections(dgId: number): void {
    this.directionService.getDropdownByDG(dgId).subscribe({
      next: (dirs) => {
        this.directions = dirs;
        this.cdr.markForCheck();
      },
      error: () => this.directions = []
    });
  }

  loadDirectionsAsync(dgId: number): Promise<void> {
    return new Promise((resolve) => {
      this.directionService.getDropdownByDG(dgId).subscribe({
        next: (dirs) => { this.directions = dirs; resolve(); },
        error: () => { this.directions = []; resolve(); }
      });
    });
  }

  loadSousDirections(dirId: number): void {
    this.sousDirectionService.getDropdownByDirection(dirId).subscribe({
      next: (sds) => {
        this.sousDirections = sds;
        this.cdr.markForCheck();
      },
      error: () => this.sousDirections = []
    });
  }

  loadSousDirectionsAsync(dirId: number): Promise<void> {
    return new Promise((resolve) => {
      this.sousDirectionService.getDropdownByDirection(dirId).subscribe({
        next: (sds) => { this.sousDirections = sds; resolve(); },
        error: () => { this.sousDirections = []; resolve(); }
      });
    });
  }

  loadServices(sdId: number): void {
    this.serviceService.getDropdownBySousDirection(sdId).subscribe({
      next: (svcs) => {
        this.services = svcs;
        this.cdr.markForCheck();
      },
      error: () => this.services = []
    });
  }

  loadServicesAsync(sdId: number): Promise<void> {
    return new Promise((resolve) => {
      this.serviceService.getDropdownBySousDirection(sdId).subscribe({
        next: (svcs) => { this.services = svcs; resolve(); },
        error: () => { this.services = []; resolve(); }
      });
    });
  }

  // ═════════════════════════════════════════════════════════════════
  // CHARGEMENT DES MANAGERS
  // ═════════════════════════════════════════════════════════════════

  loadManagers(): void {
    const fonction = this.form.get('fonction')?.value;
    const niveau = this.form.get('niveauRattachement')?.value;
    const serviceId = this.form.get('serviceId')?.value;
    const sousDirectionId = this.form.get('sousDirectionId')?.value;
    const directionId = this.form.get('directionId')?.value;
    const dgId = this.form.get('directionGeneraleId')?.value;
    
    if (!fonction) return;
    
    this.managers = [];
    
    if (fonction === Fonction.DIRECTEUR_GENERAL) {
      this.cdr.markForCheck();
      return;
    }
    
    switch (fonction) {
      case Fonction.DIRECTEUR:
        if (dgId) {
          this.employeService.getByDirectionGenerale(dgId).subscribe({
            next: (emps) => {
              this.managers = emps.filter(e => e.fonction === Fonction.DIRECTEUR_GENERAL);
              this.cdr.markForCheck();
            },
            error: () => this.managers = []
          });
        }
        break;
        
      case Fonction.SOUS_DIRECTEUR:
        if (dgId) {
          this.employeService.getByDirectionGenerale(dgId).subscribe({
            next: (emps) => {
              this.managers = emps.filter(e => e.fonction === Fonction.DIRECTEUR);
              this.cdr.markForCheck();
            },
            error: () => this.managers = []
          });
        }
        break;
        
      case Fonction.CHEF_SERVICE:
        if (sousDirectionId) {
          this.employeService.getBySousDirection(sousDirectionId).subscribe({
            next: (emps) => {
              this.managers = emps.filter(e => e.fonction === Fonction.SOUS_DIRECTEUR);
              this.cdr.markForCheck();
            },
            error: () => this.managers = []
          });
        } else if (directionId) {
          this.employeService.getByDirection(directionId).subscribe({
            next: (emps) => {
              this.managers = emps.filter(e => e.fonction === Fonction.DIRECTEUR);
              this.cdr.markForCheck();
            },
            error: () => this.managers = []
          });
        }
        break;
        
      case Fonction.EMPLOYE:
        if (serviceId) {
          this.employeService.getByService(serviceId).subscribe({
            next: (emps) => {
              this.managers = emps.filter(e => e.fonction === Fonction.CHEF_SERVICE);
              this.cdr.markForCheck();
            },
            error: () => this.managers = []
          });
        } else if (sousDirectionId) {
          this.employeService.getBySousDirection(sousDirectionId).subscribe({
            next: (emps) => {
              this.managers = emps.filter(e => e.fonction === Fonction.SOUS_DIRECTEUR);
              this.cdr.markForCheck();
            },
            error: () => this.managers = []
          });
        } else if (directionId) {
          this.employeService.getByDirection(directionId).subscribe({
            next: (emps) => {
              this.managers = emps.filter(e => e.fonction === Fonction.DIRECTEUR);
              this.cdr.markForCheck();
            },
            error: () => this.managers = []
          });
        } else if (dgId) {
          this.employeService.getByDirectionGenerale(dgId).subscribe({
            next: (emps) => {
              this.managers = emps.filter(e => e.fonction === Fonction.DIRECTEUR_GENERAL);
              this.cdr.markForCheck();
            },
            error: () => this.managers = []
          });
        }
        break;
    }
  }

  loadManagersAsync(): Promise<void> {
    return new Promise((resolve) => {
      this.loadManagers();
      setTimeout(resolve, 500);
    });
  }

  // ═════════════════════════════════════════════════════════════════
  // SOUMISSION DU FORMULAIRE
  // ═════════════════════════════════════════════════════════════════

  onSubmit(): void {
    if (this.form.invalid) {
      this.markFormGroupTouched(this.form);
      return;
    }
    
    this.saving = true;
    this.error = null;
    this.cdr.markForCheck();
    
    if (this.selectedFile) {
      this.employeService.uploadPhoto(this.selectedFile).subscribe({
        next: (response) => {
          this.form.get('photoUrl')?.setValue(response.photoUrl);
          this.saveEmploye();
        },
        error: (err) => {
          console.error('Erreur upload:', err);
          this.saving = false;
          this.error = 'خطأ في رفع الصورة';
          this.cdr.markForCheck();
        }
      });
    } else {
      this.saveEmploye();
    }
  }

  private saveEmploye(): void {
    const formValue = this.form.value;
    
    const request: EmployeRequest = {
      nom: formValue.nom,
      prenom: formValue.prenom,
      dateNaissance: formValue.dateNaissance,
      cin: formValue.cin,
      cnrps: formValue.cnrps,
      telephone: formValue.telephone || null,
      adresse: formValue.adresse || null,
      photoUrl: formValue.photoUrl || null,
      dateEmbauche: formValue.dateEmbauche,
      niveauRattachement: formValue.niveauRattachement,
      gradeId: Number(formValue.gradeId),
      fonction: formValue.fonction,
      managerId: formValue.managerId ? Number(formValue.managerId) : null,
      managerN2Id: formValue.managerN2Id ? Number(formValue.managerN2Id) : null,
      estChefService: formValue.fonction === Fonction.CHEF_SERVICE
    };
    
    // Rattachement selon le niveau
    switch (formValue.niveauRattachement) {
      case NiveauRattachementEmploye.DIRECTION_GENERALE:
        request.directionGeneraleId = Number(formValue.directionGeneraleId);
        break;
      case NiveauRattachementEmploye.DIRECTION:
        request.directionGeneraleId = Number(formValue.directionGeneraleId);
        request.directionId = Number(formValue.directionId);
        break;
      case NiveauRattachementEmploye.SOUS_DIRECTION:
        request.directionGeneraleId = Number(formValue.directionGeneraleId);
        request.directionId = Number(formValue.directionId);
        request.sousDirectionId = Number(formValue.sousDirectionId);
        break;
      case NiveauRattachementEmploye.SERVICE:
        request.directionGeneraleId = Number(formValue.directionGeneraleId);
        request.directionId = Number(formValue.directionId);
        request.sousDirectionId = Number(formValue.sousDirectionId);
        request.serviceId = Number(formValue.serviceId);
        break;
    }
    
    const operation = this.isEditMode && this.employeId
      ? this.employeService.update(this.employeId, request)
      : this.employeService.create(request);
    
    operation.subscribe({
      next: () => {
        this.saving = false;
        this.router.navigate(['/employes']);
      },
      error: (err) => {
        console.error('Erreur sauvegarde:', err);
        this.saving = false;
        this.error = err.error?.message || 'خطأ في حفظ البيانات';
        this.cdr.markForCheck();
      }
    });
  }

  // ═════════════════════════════════════════════════════════════════
  // UTILITAIRES
  // ═════════════════════════════════════════════════════════════════

  patchFormValues(employe: EmployeResponse): void {
    const formatDateForInput = (dateString: string | null | undefined): string => {
      if (!dateString) return '';
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return '';
      return date.toISOString().split('T')[0];
    };

    this.form.patchValue({
      nom: employe.nom,
      prenom: employe.prenom,
      dateNaissance: formatDateForInput(employe.dateNaissance),
      cin: employe.cin,
      cnrps: employe.cnrps,
      telephone: employe.telephone || '',
      adresse: employe.adresse || '',
      photoUrl: employe.photoUrl || '',
      dateEmbauche: formatDateForInput(employe.dateEmbauche),
      niveauRattachement: employe.niveauRattachement,
      directionGeneraleId: employe.directionGeneraleId || null,
      directionId: employe.directionId || null,
      sousDirectionId: employe.sousDirectionId || null,
      serviceId: employe.serviceId || null,
      gradeId: employe.gradeId,
      fonction: employe.fonction,
      managerId: employe.managerId || null,
      managerN2Id: employe.managerN2Id || null
    });
    
    if (employe.photoUrl) {
      this.photoPreview = employe.photoUrl.startsWith('http') 
        ? employe.photoUrl 
        : `http://localhost:8081${employe.photoUrl}`;
    } else {
      this.photoPreview = null;
    }
    
    this.updateValidators(employe.niveauRattachement);
    this.cdr.markForCheck();
  }

  resetRattachementFields(): void {
    this.form.get('directionGeneraleId')?.setValue(null);
    this.form.get('directionId')?.setValue(null);
    this.form.get('sousDirectionId')?.setValue(null);
    this.form.get('serviceId')?.setValue(null);
    this.directions = [];
    this.sousDirections = [];
    this.services = [];
    this.managers = [];
  }

  onFileSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      this.selectedFile = file;
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.photoPreview = e.target.result;
        this.cdr.markForCheck();
      };
      reader.readAsDataURL(file);
    }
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
    this.router.navigate(['/employes']);
  }
}