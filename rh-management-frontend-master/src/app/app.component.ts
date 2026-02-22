import { Component, HostBinding } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet, Router } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, CommonModule],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  isSidebarOpen = true; // Sidebar ouvert par défaut sur desktop
  structureExpanded = false;
  pageTitle = 'الرئيسية';

  structureItems = [
    { path: '/directions-generales', icon: '🏢', label: 'الإدارات العامة', color: '#60a5fa' },
    { path: '/directions', icon: '🏛️', label: 'الإدارات', color: '#34d399' },
    { path: '/sous-directions', icon: '📂', label: 'المصالح الفرعية', color: '#fbbf24' },
    { path: '/services', icon: '⚙️', label: 'المصالح', color: '#f87171' }
  ];

  constructor(private router: Router) {
    // Détecter si mobile au chargement
    this.checkScreenSize();
    
    // Écouter les changements de taille d'écran
    window.addEventListener('resize', () => {
      this.checkScreenSize();
    });

    this.router.events.subscribe(() => {
      this.updateTitleFromRoute();
    });
  }

  checkScreenSize(): void {
    // Sur mobile (< 768px), fermer le sidebar par défaut
    if (window.innerWidth <= 768) {
      this.isSidebarOpen = false;
    } else {
      this.isSidebarOpen = true;
    }
  }

  toggleSidebar(): void {
    this.isSidebarOpen = !this.isSidebarOpen;
    console.log('Sidebar toggled:', this.isSidebarOpen); // Debug
  }

  toggleStructure(): void {
    if (this.isSidebarOpen) {
      this.structureExpanded = !this.structureExpanded;
    }
  }

  isStructureActive(): boolean {
    return this.structureItems.some(item => this.router.url.includes(item.path));
  }

  private updateTitleFromRoute(): void {
    const url = this.router.url;
    if (url.includes('directions-generales')) this.pageTitle = 'الإدارات العامة';
    else if (url.includes('directions')) this.pageTitle = 'الإدارات';
    else if (url.includes('sous-directions')) this.pageTitle = 'المصالح الفرعية';
    else if (url.includes('services')) this.pageTitle = 'المصالح';
    else if (url.includes('employes')) this.pageTitle = 'الموظفون';
    else if (url.includes('types-conges')) this.pageTitle = 'أنواع العطل';
    else if (url.includes('grades')) this.pageTitle = 'الرتب';
    else this.pageTitle = 'الرئيسية';
    
    if (this.isStructureActive()) {
      this.structureExpanded = true;
    }
  }
}