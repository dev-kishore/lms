import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { CourseService } from './course.service';
import { Course } from '../models';

describe('CourseService', () => {
  let service: CourseService;
  let httpMock: HttpTestingController;

  const mockCourses: Course[] = [
    {
      id: 1,
      courseName: 'Complete Angular Development Course for Beginners',
      duration: 40,
      description: 'Learn Angular from scratch with hands-on projects.',
      technology: 'Angular',
      launchUrl: 'https://example.com/angular',
      approvalStatus: 'approved',
      approvals: {
        lead: { approved: true, approvedBy: 'Lead', approvedDate: '2026-01-10T10:00:00Z' },
        admin: { approved: true, approvedBy: 'Admin', approvedDate: '2026-01-11T14:30:00Z' }
      },
      createdBy: 1,
      createdDate: '2026-01-10T08:00:00Z'
    },
    {
      id: 2,
      courseName: 'Node.js Backend Development Course',
      duration: 30,
      description: 'Complete guide to Node.js backend development.',
      technology: 'Node.js',
      launchUrl: 'https://example.com/nodejs',
      approvalStatus: 'pending-admin',
      approvals: {
        lead: { approved: true, approvedBy: 'Lead', approvedDate: '2026-01-11T16:00:00Z' },
        admin: { approved: false, approvedBy: null, approvedDate: null }
      },
      createdBy: 2,
      createdDate: '2026-01-11T14:00:00Z'
    }
  ];

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        CourseService,
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });
    service = TestBed.inject(CourseService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should get all courses', () => {
    service.getAllCourses().subscribe(courses => {
      expect(courses.length).toBe(2);
      expect(courses).toEqual(mockCourses);
    });

    const req = httpMock.expectOne('http://localhost:3000/courses');
    expect(req.request.method).toBe('GET');
    req.flush(mockCourses);
  });

  it('should get approved courses only', () => {
    service.getApprovedCourses().subscribe(courses => {
      expect(courses.length).toBe(1);
      expect(courses[0].approvalStatus).toBe('approved');
    });

    const req = httpMock.expectOne('http://localhost:3000/courses');
    req.flush(mockCourses);
  });

  it('should get pending courses only', () => {
    service.getPendingCourses().subscribe(courses => {
      expect(courses.length).toBe(1);
      expect(courses[0].approvalStatus).toBe('pending-admin');
    });

    const req = httpMock.expectOne('http://localhost:3000/courses');
    req.flush(mockCourses);
  });

  it('should get course by id', () => {
    const courseId = 1;
    service.getCourseById(courseId).subscribe(course => {
      expect(course).toEqual(mockCourses[0]);
    });

    const req = httpMock.expectOne(`http://localhost:3000/courses/${courseId}`);
    expect(req.request.method).toBe('GET');
    req.flush(mockCourses[0]);
  });

  it('should create a new course', () => {
    const newCourse: Omit<Course, 'id'> = {
      courseName: 'Test Course Name for Unit Testing',
      duration: 25,
      description: 'This is a test course description with more than one hundred characters to meet the requirement.',
      technology: 'React',
      launchUrl: 'https://example.com/react',
      createdBy: 1,
      approvalStatus: 'pending-lead',
      approvals: {
        lead: { approved: false, approvedBy: null, approvedDate: null },
        admin: { approved: false, approvedBy: null, approvedDate: null }
      },
      createdDate: new Date().toISOString()
    };

    service.createCourse(newCourse).subscribe(course => {
      expect(course.courseName).toBe(newCourse.courseName);
      expect(course.approvalStatus).toBe('pending-lead');
    });

    const req = httpMock.expectOne('http://localhost:3000/courses');
    expect(req.request.method).toBe('POST');
    expect(req.request.body.approvalStatus).toBe('pending-lead');
    req.flush({ ...newCourse, id: 3 });
  });

  it('should delete a course', () => {
    const courseId = 1;
    service.deleteCourse(courseId).subscribe(() => {});

    const req = httpMock.expectOne(`http://localhost:3000/courses/${courseId}`);
    expect(req.request.method).toBe('DELETE');
    req.flush({});
  });

  it('should search courses by technology', () => {
    service.searchCourses({ technology: 'Angular' }).subscribe(courses => {
      expect(courses.length).toBeGreaterThan(0);
      expect(courses[0].technology).toContain('Angular');
    });

    const req = httpMock.expectOne('http://localhost:3000/courses');
    req.flush(mockCourses);
  });

  it('should filter courses by duration range', () => {
    service.searchCourses({ minDuration: 30, maxDuration: 40 }).subscribe(courses => {
      expect(courses.length).toBeGreaterThan(0);
      courses.forEach(course => {
        expect(course.duration).toBeGreaterThanOrEqual(30);
        expect(course.duration).toBeLessThanOrEqual(40);
      });
    });

    const req = httpMock.expectOne('http://localhost:3000/courses');
    req.flush(mockCourses);
  });

  it('should get unique technologies', () => {
    service.getTechnologies().subscribe(technologies => {
      expect(technologies.length).toBe(2);
      expect(technologies).toContain('Angular');
      expect(technologies).toContain('Node.js');
    });

    const req = httpMock.expectOne('http://localhost:3000/courses');
    req.flush(mockCourses);
  });
});
