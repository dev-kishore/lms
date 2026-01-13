import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { AuthService } from './auth.service';
import { User } from '../models';

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        AuthService,
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });
    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
    localStorage.clear();
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should register a new user', () => {
    const mockUser: User = {
      id: 1,
      userName: 'Test User',
      email: 'test@example.com',
      password: 'Test1234',
      role: 'user'
    };

    service.register({
      userName: 'Test User',
      email: 'test@example.com',
      password: 'Test1234',
      role: 'user'
    }).subscribe(user => {
      expect(user).toEqual(mockUser);
      expect(service.getCurrentUser()).toEqual(mockUser);
    });

    const req = httpMock.expectOne('http://localhost:3000/users');
    expect(req.request.method).toBe('POST');
    req.flush(mockUser);
  });

  it('should login a user with valid credentials', () => {
    const mockUser: User = {
      id: 1,
      userName: 'Test User',
      email: 'test@example.com',
      password: 'Test1234',
      role: 'user'
    };

    service.login({
      email: 'test@example.com',
      password: 'Test1234'
    }).subscribe(user => {
      expect(user).toEqual(mockUser);
      expect(service.isAuthenticated()).toBe(true);
    });

    const req = httpMock.expectOne(req => 
      req.url === 'http://localhost:3000/users' && 
      req.params.get('email') === 'test@example.com'
    );
    expect(req.request.method).toBe('GET');
    req.flush([mockUser]);
  });

  it('should logout a user', () => {
    localStorage.setItem('lms_token', 'test-token');
    localStorage.setItem('lms_user', JSON.stringify({ id: 1, userName: 'Test' }));
    
    service.logout();
    
    expect(localStorage.getItem('lms_token')).toBeNull();
    expect(localStorage.getItem('lms_user')).toBeNull();
    expect(service.getCurrentUser()).toBeNull();
  });

  it('should check if user is admin', () => {
    const adminUser: User = {
      id: 1,
      userName: 'Admin',
      email: 'admin@test.com',
      password: 'Admin123',
      role: 'admin'
    };

    localStorage.setItem('lms_user', JSON.stringify(adminUser));
    service['currentUserSubject'].next(adminUser);

    expect(service.isAdmin()).toBe(true);
  });

  it('should check if user is not admin', () => {
    const regularUser: User = {
      id: 1,
      userName: 'User',
      email: 'user@test.com',
      password: 'User1234',
      role: 'user'
    };

    localStorage.setItem('lms_user', JSON.stringify(regularUser));
    service['currentUserSubject'].next(regularUser);

    expect(service.isAdmin()).toBe(false);
  });
});
