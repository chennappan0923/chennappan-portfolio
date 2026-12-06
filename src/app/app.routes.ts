import { Routes } from '@angular/router';
import { adminGuard, adminLoginRedirectGuard } from './core/guards/admin.guard';
import { AdminLayoutComponent } from './shared/layouts/admin-layout.component';
import { PublicLayoutComponent } from './shared/layouts/public-layout.component';

export const routes: Routes = [
  {
    path: '',
    component: PublicLayoutComponent,
    children: [
      {
        path: '',
        loadComponent: () => import('./public/home/home.component').then((m) => m.HomeComponent)
      },
      {
        path: 'about',
        loadComponent: () => import('./public/about/about.component').then((m) => m.AboutComponent)
      },
      {
        path: 'skills',
        loadComponent: () => import('./public/skills/skills.component').then((m) => m.SkillsComponent)
      },
      {
        path: 'experience',
        loadComponent: () =>
          import('./public/experience/experience.component').then((m) => m.ExperienceComponent)
      },
      {
        path: 'projects',
        loadComponent: () =>
          import('./public/projects/projects.component').then((m) => m.ProjectsComponent)
      },
      {
        path: 'projects/:slug',
        loadComponent: () =>
          import('./public/project-details/project-details.component').then(
            (m) => m.ProjectDetailsComponent
          )
      },
      {
        path: 'education',
        loadComponent: () =>
          import('./public/education/education.component').then((m) => m.EducationComponent)
      },
      {
        path: 'contact',
        loadComponent: () =>
          import('./public/contact/contact.component').then((m) => m.ContactComponent)
      },
      {
        path: 'privacy',
        loadComponent: () =>
          import('./public/privacy/privacy.component').then((m) => m.PrivacyComponent)
      }
    ]
  },
  {
    path: 'admin/login',
    canActivate: [adminLoginRedirectGuard],
    loadComponent: () =>
      import('./admin/login/admin-login.component').then((m) => m.AdminLoginComponent)
  },
  {
    path: 'admin',
    component: AdminLayoutComponent,
    canActivate: [adminGuard],
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./admin/dashboard/admin-dashboard.component').then((m) => m.AdminDashboardComponent)
      },
      {
        path: 'notifications',
        loadComponent: () =>
          import('./admin/notifications/admin-notifications.component').then(
            (m) => m.AdminNotificationsComponent
          )
      },
      {
        path: 'visitors',
        loadComponent: () =>
          import('./admin/visitors/admin-visitors.component').then((m) => m.AdminVisitorsComponent)
      },
      {
        path: 'analytics',
        loadComponent: () =>
          import('./admin/analytics/admin-analytics.component').then(
            (m) => m.AdminAnalyticsComponent
          )
      },
      {
        path: 'projects',
        loadComponent: () =>
          import('./admin/projects/admin-projects.component').then((m) => m.AdminProjectsComponent)
      },
      {
        path: 'experiences',
        loadComponent: () =>
          import('./admin/experiences/admin-experiences.component').then(
            (m) => m.AdminExperiencesComponent
          )
      },
      {
        path: 'skills',
        loadComponent: () =>
          import('./admin/skills/admin-skills.component').then((m) => m.AdminSkillsComponent)
      },
      {
        path: 'messages',
        loadComponent: () =>
          import('./admin/messages/admin-messages.component').then((m) => m.AdminMessagesComponent)
      },
      {
        path: 'resume',
        loadComponent: () =>
          import('./admin/resume/admin-resume.component').then((m) => m.AdminResumeComponent)
      },
      {
        path: 'settings',
        loadComponent: () =>
          import('./admin/settings/admin-settings.component').then((m) => m.AdminSettingsComponent)
      }
    ]
  },
  {
    path: '**',
    redirectTo: ''
  }
];
