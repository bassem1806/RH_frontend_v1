import { Component, OnInit, ViewChild, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

// FullCalendar
import { FullCalendarModule } from '@fullcalendar/angular';
import { CalendarOptions, DateSelectArg, EventClickArg, EventDropArg } from '@fullcalendar/core';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import bootstrap5Plugin from '@fullcalendar/bootstrap5';
import arLocale from '@fullcalendar/core/locales/ar';

import { CalendrierService } from '../../services/calendrier.service';
import { 
  CalendrierEvenement, 
  CalendrierFiltres,
  TypeEvenementCalendrier,
  TypeEvenementLabels,
  CouleurEvenement 
} from '../../models/calendrier.model';

@Component({
  selector: 'app-calendrier',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    FullCalendarModule
  ],
  templateUrl: './calendrier.component.html',
  styleUrls: ['./calendrier.component.css']
})
export class CalendrierComponent implements OnInit {
  @ViewChild('calendar') calendarComponent: any;

  // Options FullCalendar
  calendarOptions: CalendarOptions = {
    plugins: [dayGridPlugin, timeGridPlugin, interactionPlugin, bootstrap5Plugin],
    initialView: 'timeGridWeek', // Vue semaine par défaut
    locale: arLocale,
    direction: 'rtl',
    headerToolbar: {
      left: 'prev,next today',
      center: 'title',
      right: 'dayGridMonth,timeGridWeek,timeGridDay'
    },
    buttonText: {
      today: 'اليوم',
      month: 'شهر',
      week: 'أسبوع',
      day: 'يوم'
    },
    // Hauteur automatique
    height: 'auto',
    // Interaction
    selectable: true,
    selectMirror: true,
    select: this.handleDateSelect.bind(this),
    eventClick: this.handleEventClick.bind(this),
    eventDrop: this.handleEventDrop.bind(this),
    eventResize: this.handleEventResize.bind(this),
    // Édition
    editable: true,
    droppable: true,
    // Heures
    slotMinTime: '08:00:00',
    slotMaxTime: '18:00:00',
    allDaySlot: true,
    // Événements
    events: [],
    // Styles
    themeSystem: 'bootstrap5',
    eventTimeFormat: {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    }
  };

  // Données
  evenements: CalendrierEvenement[] = [];
  filtres: CalendrierFiltres = {
    dateDebut: '',
    dateFin: ''
  };

  // États
  loading = false;
  error: string | null = null;
  currentView: 'dayGridMonth' | 'timeGridWeek' | 'timeGridDay' = 'timeGridWeek';

  // Modal détails
  showDetailModal = false;
  selectedEvent: CalendrierEvenement | null = null;

  // Labels
  TypeEvenementLabels = TypeEvenementLabels;

  constructor(
    private calendrierService: CalendrierService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.initializeDates();
    this.chargerEvenements();
  }

  /**
   * Initialise les dates (semaine courante)
   */
  private initializeDates(): void {
    const today = new Date();
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay()); // Dimanche
    
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6); // Samedi

    this.filtres.dateDebut = this.formatDate(startOfWeek);
    this.filtres.dateFin = this.formatDate(endOfWeek);
  }

  /**
   * Charge les événements depuis le backend
   */
  chargerEvenements(): void {
    this.loading = true;
    this.error = null;

    this.calendrierService.getEvenements(this.filtres).subscribe({
      next: (response) => {
        this.evenements = response.evenements;
        this.updateCalendarEvents();
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: (err) => {
        console.error('Erreur chargement calendrier:', err);
        this.error = 'خطأ في تحميل التقويم';
        this.loading = false;
        this.cdr.markForCheck();
      }
    });
  }

  /**
   * Met à jour les événements dans FullCalendar
   */
  private updateCalendarEvents(): void {
    const events = this.evenements.map(evt => ({
      id: evt.id,
      title: evt.title,
      start: evt.start,
      end: evt.end,
      allDay: evt.allDay,
      backgroundColor: evt.couleur,
      borderColor: evt.couleur,
      textColor: '#ffffff',
      extendedProps: evt.extendedProps
    }));

    this.calendarOptions = {
      ...this.calendarOptions,
      events: events
    };
  }

  /**
   * Changement de vue (mois/semaine/jour)
   */
  changeView(view: 'dayGridMonth' | 'timeGridWeek' | 'timeGridDay'): void {
    this.currentView = view;
    if (this.calendarComponent) {
      this.calendarComponent.getApi().changeView(view);
    }
  }

  /**
   * Navigation précédent/suivant
   */
  prev(): void {
    if (this.calendarComponent) {
      this.calendarComponent.getApi().prev();
      this.updateFiltresFromCalendar();
    }
  }

  next(): void {
    if (this.calendarComponent) {
      this.calendarComponent.getApi().next();
      this.updateFiltresFromCalendar();
    }
  }

  today(): void {
    if (this.calendarComponent) {
      this.calendarComponent.getApi().today();
      this.updateFiltresFromCalendar();
    }
  }

  /**
   * Met à jour les filtres après navigation
   */
  private updateFiltresFromCalendar(): void {
    const calendarApi = this.calendarComponent.getApi();
    const view = calendarApi.view;
    
    this.filtres.dateDebut = this.formatDate(view.activeStart);
    this.filtres.dateFin = this.formatDate(view.activeEnd);
    
    this.chargerEvenements();
  }

  /**
   * Sélection d'une date (création rapide)
   */
  handleDateSelect(selectInfo: DateSelectArg): void {
    // Ouvrir modal création tâche/congé
    console.log('Date sélectionnée:', selectInfo);
    // TODO: Ouvrir modal création
  }

  /**
   * Clic sur un événement (détails)
   */
  handleEventClick(clickInfo: EventClickArg): void {
    const eventId = clickInfo.event.id;
    this.selectedEvent = this.evenements.find(e => e.id === eventId) || null;
    this.showDetailModal = true;
    this.cdr.detectChanges();
  }

  /**
   * Drag & drop d'un événement
   */
  handleEventDrop(dropInfo: EventDropArg): void {
    const eventId = dropInfo.event.id;
    const newStart = dropInfo.event.start?.toISOString() || '';
    const newEnd = dropInfo.event.end?.toISOString() || '';

    // Les congés ne peuvent pas être déplacés
    if (eventId.startsWith('conge-')) {
      dropInfo.revert();
      alert('لا يمكن نقل العطل - يجب تعديلها من نافذة الطلب');
      return;
    }

    this.calendrierService.deplacerEvenement(eventId, newStart, newEnd).subscribe({
      next: () => {
        this.chargerEvenements();
      },
      error: (err) => {
        console.error('Erreur déplacement:', err);
        dropInfo.revert();
      }
    });
  }

  /**
   * Redimensionnement d'un événement
   */
handleEventResize(resizeInfo: any): void {
  // Même logique que drag & drop
  this.handleEventDrop(resizeInfo);
}

  /**
   * Ferme le modal détails
   */
  closeDetailModal(): void {
    this.showDetailModal = false;
    this.selectedEvent = null;
    this.cdr.markForCheck();
  }

  /**
 * Ouvre le modal de création (placeholder pour l'instant)
 */
openCreateModal(): void {
  // TODO: Ouvrir modal création tâche
  console.log('Création nouvelle tâche');
  alert('سيتم إضافة هذه الميزة قريباً');
}

  /**
   * Formatte une date en ISO string (YYYY-MM-DD)
   */
  private formatDate(date: Date): string {
    return date.toISOString().split('T')[0];
  }

  /**
   * Retourne la couleur pour la légende
   */
  getLegendColor(type: string, statut?: string): string {
    switch (type) {
      case 'CONGE':
        if (statut === 'APPROUVE') return CouleurEvenement.CONGE_APPROUVE;
        if (statut === 'REFUSE') return CouleurEvenement.CONGE_REFUSE;
        return CouleurEvenement.CONGE_EN_ATTENTE;
      case 'TACHE':
        return CouleurEvenement.TACHE_A_FAIRE;
      case 'REUNION':
        return CouleurEvenement.REUNION;
      default:
        return '#ccc';
    }
  }
}