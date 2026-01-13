import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { CourseService, AuthService } from '../../services';
import { CustomValidators } from '../../validators';

@Component({
  selector: 'app-add-course',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './add-course.component.html',
  styleUrl: './add-course.component.css'
})
export class AddCourseComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly courseService = inject(CourseService);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  courseForm: FormGroup;
  errorMessage = '';
  successMessage = '';
  isSubmitting = false;

  constructor() {
    this.courseForm = this.fb.group({
      courseName: ['', [Validators.required, CustomValidators.minLength(20)]],
      duration: ['', [Validators.required, CustomValidators.numeric()]],
      description: ['', [Validators.required, CustomValidators.minLength(100)]],
      technology: ['', [Validators.required]],
      launchUrl: ['', [Validators.required, Validators.pattern('https?://.+')]]
    });
  }

  ngOnInit(): void {
    if (!this.authService.isAdmin()) {
      this.router.navigate(['/']);
    }
  }

  onSubmit(): void {
    if (this.courseForm.valid && !this.isSubmitting) {
      this.isSubmitting = true;
      this.errorMessage = '';
      this.successMessage = '';

      const currentUser = this.authService.getCurrentUser();
      const courseData = {
        ...this.courseForm.value,
        duration: Number(this.courseForm.value.duration),
        createdBy: currentUser?.id || 0
      };

      this.courseService.createCourse(courseData).subscribe({
        next: () => {
          this.successMessage = 'Course submitted successfully! Awaiting approval.';
          this.courseForm.reset();
          setTimeout(() => {
            this.router.navigate(['/admin/courses']);
          }, 2000);
        },
        error: (error) => {
          this.errorMessage = error.message || 'Failed to create course. Please try again.';
          this.isSubmitting = false;
        },
        complete: () => {
          this.isSubmitting = false;
        }
      });
    } else {
      Object.keys(this.courseForm.controls).forEach(key => {
        const control = this.courseForm.get(key);
        if (control?.invalid) {
          control.markAsTouched();
        }
      });
    }
  }

  getErrorMessage(fieldName: string): string {
    const control = this.courseForm.get(fieldName);
    if (control?.hasError('required')) {
      return `${fieldName.charAt(0).toUpperCase() + fieldName.slice(1)} is required`;
    }
    if (control?.hasError('minLength')) {
      return control.errors?.['minLength'];
    }
    if (control?.hasError('numeric')) {
      return control.errors?.['numeric'];
    }
    if (control?.hasError('pattern')) {
      return 'Please enter a valid URL (http:// or https://)';
    }
    return '';
  }

  isFieldInvalid(fieldName: string): boolean {
    const control = this.courseForm.get(fieldName);
    return !!(control && control.invalid && (control.dirty || control.touched));
  }

  getCharacterCount(fieldName: string): number {
    return this.courseForm.get(fieldName)?.value?.length || 0;
  }
}
