import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { map, catchError, switchMap } from 'rxjs/operators';
import { Course, CourseSearchFilter, ApprovalStatus } from '../models';

@Injectable({
  providedIn: 'root'
})
export class CourseService {
  private readonly http = inject(HttpClient);
  private readonly API_URL = 'http://localhost:3000/courses';

  constructor() { }

  getAllCourses(): Observable<Course[]> {
    return this.http.get<Course[]>(this.API_URL).pipe(
      catchError(error => {
        console.error('Error fetching courses:', error);
        return throwError(() => new Error('Failed to fetch courses'));
      })
    );
  }

  getApprovedCourses(): Observable<Course[]> {
    return this.getAllCourses().pipe(
      map(courses => courses.filter(course => course.approvalStatus === 'approved'))
    );
  }

  getPendingCourses(): Observable<Course[]> {
    return this.getAllCourses().pipe(
      map(courses => courses.filter(course =>
        course.approvalStatus === 'pending-lead' || course.approvalStatus === 'pending-admin'
      ))
    );
  }

  getCourseById(id: string): Observable<Course> {
    return this.http.get<Course>(`${this.API_URL}/${id}`).pipe(
      catchError(error => {
        console.error('Error fetching course:', error);
        return throwError(() => new Error('Failed to fetch course'));
      })
    );
  }

  searchCourses(filters: CourseSearchFilter): Observable<Course[]> {
    return this.getApprovedCourses().pipe(
      map(courses => {
        let filtered = courses;

        if (filters.technology) {
          filtered = filtered.filter(course =>
            course.technology.toLowerCase().includes(filters.technology!.toLowerCase())
          );
        }

        if (filters.searchTerm) {
          const term = filters.searchTerm.toLowerCase();
          filtered = filtered.filter(course =>
            course.courseName.toLowerCase().includes(term) ||
            course.description.toLowerCase().includes(term) ||
            course.technology.toLowerCase().includes(term)
          );
        }

        if (filters.minDuration !== undefined) {
          filtered = filtered.filter(course => course.duration >= filters.minDuration!);
        }

        if (filters.maxDuration !== undefined) {
          filtered = filtered.filter(course => course.duration <= filters.maxDuration!);
        }

        return filtered;
      })
    );
  }

  createCourse(course: Omit<Course, 'id'>): Observable<Course> {
    const newCourse = {
      ...course,
      approvalStatus: 'pending-lead' as ApprovalStatus,
      approvals: {
        lead: {
          approved: false,
          approvedBy: null,
          approvedDate: null
        },
        admin: {
          approved: false,
          approvedBy: null,
          approvedDate: null
        }
      },
      createdDate: new Date().toISOString()
    };

    return this.http.post<Course>(this.API_URL, newCourse).pipe(
      catchError(error => {
        console.error('Error creating course:', error);
        return throwError(() => new Error('Failed to create course'));
      })
    );
  }

  updateCourse(id: string, course: Partial<Course>): Observable<Course> {
    return this.http.patch<Course>(`${this.API_URL}/${id}`, course).pipe(
      catchError(error => {
        console.error('Error updating course:', error);
        return throwError(() => new Error('Failed to update course'));
      })
    );
  }

  deleteCourse(id: string): Observable<void> {
    return this.http.delete<void>(`${this.API_URL}/${id}`).pipe(
      catchError(error => {
        console.error('Error deleting course:', error);
        return throwError(() => new Error('Failed to delete course'));
      })
    );
  }

  approveCourseByLead(courseId: string, approvedBy: string): Observable<Course> {
    return this.getCourseById(courseId).pipe(
      map(course => ({
        ...course,
        approvalStatus: 'pending-admin' as ApprovalStatus,
        approvals: {
          ...course.approvals,
          lead: {
            approved: true,
            approvedBy,
            approvedDate: new Date().toISOString()
          }
        }
      })),
      switchMap(updatedCourse => this.http.put<Course>(`${this.API_URL}/${courseId}`, updatedCourse))
    );
  }

  approveCourseByAdmin(courseId: string, approvedBy: string): Observable<Course> {
    return this.getCourseById(courseId).pipe(
      map(course => ({
        ...course,
        approvalStatus: 'approved' as ApprovalStatus,
        approvals: {
          ...course.approvals,
          admin: {
            approved: true,
            approvedBy,
            approvedDate: new Date().toISOString()
          }
        }
      })),
      switchMap(updatedCourse => this.http.put<Course>(`${this.API_URL}/${courseId}`, updatedCourse))
    );
  }

  rejectCourse(courseId: string): Observable<Course> {
    return this.updateCourse(courseId, { approvalStatus: 'rejected' });
  }

  getTechnologies(): Observable<string[]> {
    return this.getAllCourses().pipe(
      map(courses => {
        const technologies = courses.map(course => course.technology);
        return [...new Set(technologies)].sort();
      })
    );
  }
}
