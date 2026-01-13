import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { CourseService, AuthService } from '../../services';
import { Course } from '../../models';

@Component({
  selector: 'app-admin-courses',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './admin-courses.component.html',
  styleUrl: './admin-courses.component.css'
})
export class AdminCoursesComponent implements OnInit {
  private readonly courseService = inject(CourseService);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  courses: Course[] = [];
  filteredCourses: Course[] = [];
  loading = true;
  errorMessage = '';
  selectedFilter: 'all' | 'approved' | 'pending' | 'rejected' = 'all';
  searchTerm = '';

  ngOnInit(): void {
    if (!this.authService.isAdmin()) {
      this.router.navigate(['/']);
      return;
    }
    this.loadCourses();
  }

  loadCourses(): void {
    this.loading = true;
    this.courseService.getAllCourses().subscribe({
      next: (courses) => {
        this.courses = courses;
        this.applyFilters();
        this.loading = false;
      },
      error: (error) => {
        this.errorMessage = 'Failed to load courses';
        this.loading = false;
      }
    });
  }

  applyFilters(): void {
    let filtered = [...this.courses];

    if (this.selectedFilter !== 'all') {
      if (this.selectedFilter === 'pending') {
        filtered = filtered.filter(c => c.approvalStatus === 'pending-lead' || c.approvalStatus === 'pending-admin');
      } else {
        filtered = filtered.filter(c => c.approvalStatus === this.selectedFilter);
      }
    }

    if (this.searchTerm) {
      const term = this.searchTerm.toLowerCase();
      filtered = filtered.filter(c =>
        c.courseName.toLowerCase().includes(term) ||
        c.technology.toLowerCase().includes(term) ||
        c.description.toLowerCase().includes(term)
      );
    }

    this.filteredCourses = filtered;
  }

  onFilterChange(filter: 'all' | 'approved' | 'pending' | 'rejected'): void {
    this.selectedFilter = filter;
    this.applyFilters();
  }

  onSearchChange(event: Event): void {
    this.searchTerm = (event.target as HTMLInputElement).value;
    this.applyFilters();
  }

  deleteCourse(course: Course): void {
    if (confirm(`Are you sure you want to delete "${course.courseName}"?`)) {
      this.courseService.deleteCourse(course.id!).subscribe({
        next: () => {
          this.loadCourses();
        },
        error: (error) => {
          alert('Failed to delete course');
        }
      });
    }
  }

  getStatusBadgeClass(status: string): string {
    switch (status) {
      case 'approved':
        return 'bg-green-100 text-green-800';
      case 'pending-lead':
      case 'pending-admin':
        return 'bg-yellow-100 text-yellow-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  }

  getStatusLabel(status: string): string {
    switch (status) {
      case 'approved':
        return 'Approved';
      case 'pending-lead':
        return 'Pending Lead';
      case 'pending-admin':
        return 'Pending Admin';
      case 'rejected':
        return 'Rejected';
      default:
        return status;
    }
  }
}
