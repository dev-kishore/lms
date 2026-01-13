import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { CourseService, AuthService } from '../../services';
import { Course } from '../../models';

@Component({
  selector: 'app-course-approval',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './course-approval.component.html',
  styleUrl: './course-approval.component.css'
})
export class CourseApprovalComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly courseService = inject(CourseService);
  private readonly authService = inject(AuthService);

  course: Course | null = null;
  loading = true;
  errorMessage = '';
  successMessage = '';
  isProcessing = false;

  ngOnInit(): void {
    const courseId = this.route.snapshot.paramMap.get('id');
    if (courseId) {
      this.loadCourse(courseId);
    }
  }

  loadCourse(id: string): void {
    this.loading = true;
    this.courseService.getCourseById(id).subscribe({
      next: (course) => {
        console.log(course)
        this.course = course;
        this.loading = false;
      },
      error: (error) => {
        this.errorMessage = 'Failed to load course';
        this.loading = false;
      }
    });
  }

  canApprove(): boolean {
    if (!this.course || !this.authService.isAdmin()) {
      return false;
    }

    return this.course.approvalStatus === 'pending-lead' || 
           this.course.approvalStatus === 'pending-admin';
  }

  approveByLead(): void {
    if (!this.course || this.isProcessing) return;

    this.isProcessing = true;
    this.errorMessage = '';
    const currentUser = this.authService.getCurrentUser();

    this.courseService.approveCourseByLead(this.course.id!, currentUser?.userName || 'Lead').subscribe({
      next: (updatedCourse) => {
        this.successMessage = 'Course approved by Lead successfully!';
        this.loadCourse(this.course!.id!);
        this.isProcessing = false;
      },
      error: (error) => {
        this.errorMessage = 'Failed to approve course';
        this.isProcessing = false;
      }
    });
  }

  approveByAdmin(): void {
    if (!this.course || this.isProcessing) return;

    this.isProcessing = true;
    this.errorMessage = '';
    const currentUser = this.authService.getCurrentUser();

    this.courseService.approveCourseByAdmin(this.course.id!, currentUser?.userName || 'Admin').subscribe({
      next: (updatedCourse) => {
        this.successMessage = 'Course fully approved and published!';
        this.loadCourse(this.course!.id!);
        this.isProcessing = false;
      },
      error: (error) => {
        this.errorMessage = 'Failed to approve course';
        this.isProcessing = false;
      }
    });
  }

  rejectCourse(): void {
    if (!this.course || this.isProcessing) return;

    if (!confirm('Are you sure you want to reject this course?')) {
      return;
    }

    this.isProcessing = true;
    this.errorMessage = '';

    this.courseService.rejectCourse(this.course.id!).subscribe({
      next: () => {
        this.successMessage = 'Course rejected successfully';
        setTimeout(() => {
          this.router.navigate(['/admin/courses']);
        }, 2000);
      },
      error: (error) => {
        this.errorMessage = 'Failed to reject course';
        this.isProcessing = false;
      }
    });
  }

  getApprovalStep(): number {
    if (!this.course) return 0;

    switch (this.course.approvalStatus) {
      case 'pending-lead':
        return 1;
      case 'pending-admin':
        return 2;
      case 'approved':
        return 3;
      default:
        return 0;
    }
  }
}
