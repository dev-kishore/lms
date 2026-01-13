import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CourseService } from '../../services';
import { Course, CourseSearchFilter } from '../../models';

@Component({
  selector: 'app-course-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './course-list.component.html',
  styleUrl: './course-list.component.css'
})
export class CourseListComponent implements OnInit {
  private readonly courseService = inject(CourseService);

  courses: Course[] = [];
  filteredCourses: Course[] = [];
  technologies: string[] = [];
  loading = true;
  errorMessage = '';

  searchTerm = '';
  selectedTechnology = '';
  minDuration: number | undefined;
  maxDuration: number | undefined;

  ngOnInit(): void {
    this.loadCourses();
    this.loadTechnologies();
  }

  loadCourses(): void {
    this.loading = true;
    this.courseService.getApprovedCourses().subscribe({
      next: (courses) => {
        this.courses = courses;
        this.filteredCourses = courses;
        this.loading = false;
      },
      error: (error) => {
        this.errorMessage = 'Failed to load courses';
        this.loading = false;
      }
    });
  }

  loadTechnologies(): void {
    this.courseService.getTechnologies().subscribe({
      next: (technologies) => {
        this.technologies = technologies;
      }
    });
  }

  applyFilters(): void {
    const filters: CourseSearchFilter = {
      searchTerm: this.searchTerm || undefined,
      technology: this.selectedTechnology || undefined,
      minDuration: this.minDuration,
      maxDuration: this.maxDuration
    };

    this.courseService.searchCourses(filters).subscribe({
      next: (courses) => {
        this.filteredCourses = courses;
      },
      error: (error) => {
        this.errorMessage = 'Failed to filter courses';
      }
    });
  }

  resetFilters(): void {
    this.searchTerm = '';
    this.selectedTechnology = '';
    this.minDuration = undefined;
    this.maxDuration = undefined;
    this.filteredCourses = this.courses;
  }

  onSearch(): void {
    this.applyFilters();
  }

  onTechnologyChange(): void {
    this.applyFilters();
  }

  onDurationChange(): void {
    this.applyFilters();
  }
}
