import { Routes } from '@angular/router';
import { HomeComponent } from './components/home/home.component';
import { LoginComponent } from './components/login/login.component';
import { AddCourseComponent } from './components/add-course/add-course.component';
import { AdminCoursesComponent } from './components/admin-courses/admin-courses.component';
import { CourseApprovalComponent } from './components/course-approval/course-approval.component';
import { CourseListComponent } from './components/course-list/course-list.component';
import { RegisterComponent } from './components/register/register.component';
import { guestGuard, authGuard, adminGuard } from './guards';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'login', component: LoginComponent, canActivate: [guestGuard] },
  { path: 'register', component: RegisterComponent, canActivate: [guestGuard] },
  { path: 'courses', component: CourseListComponent },
  { 
    path: 'admin', 
    canActivate: [authGuard, adminGuard],
    children: [
      { path: 'courses', component: AdminCoursesComponent },
      { path: 'add-course', component: AddCourseComponent },
      { path: 'approvals/:id', component: CourseApprovalComponent }
    ]
  },
  { path: '**', redirectTo: '' }
];