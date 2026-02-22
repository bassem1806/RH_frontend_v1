import { Component, inject, ChangeDetectorRef, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements AfterViewInit {
  
  private cdr = inject(ChangeDetectorRef);
  
  currentDate = new Date();
  
  stats = [
    { title: 'الإدارات العامة', value: 5, icon: '🏢', color: '#3b82f6', route: '/directions-generales' },
    { title: 'الإدارات', value: 12, icon: '📁', color: '#10b981', route: '/directions' },
    { title: 'المصالح الفرعية', value: 8, icon: '📂', color: '#f59e0b', route: '/sous-directions' },
    { title: 'الموظفون', value: 156, icon: '👤', color: '#8b5cf6', route: '/employes' }
  ];

  recentActivities = [
    { action: 'إضافة إدارة عامة جديدة', user: 'المستخدم', time: 'منذ 5 دقائق', icon: '➕' },
    { action: 'تعطيل إدارة', user: 'المستخدم', time: 'منذ 30 دقيقة', icon: '⏸️' },
    { action: 'تعديل بيانات موظف', user: 'المستخدم', time: 'منذ ساعة', icon: '✏️' },
    { action: 'إضافة مصلحة فرعية', user: 'المستخدم', time: 'منذ 3 ساعات', icon: '➕' }
  ];

  ngAfterViewInit(): void {
    // Forcer le rafraîchissement après le premier rendu
    setTimeout(() => {
      this.cdr.detectChanges();
    }, 0);
  }
}