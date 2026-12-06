import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { vi } from 'vitest';
import { App } from './app';
import { routes } from './app.routes';
import { AuthService } from './core/auth/auth.service';
import { adminGuard, adminLoginRedirectGuard } from './core/guards/admin.guard';
import { stripUndefined } from './core/services/admin-data.service';
import { AnalyticsService } from './core/services/analytics.service';
import { ContactService } from './core/services/contact.service';
import { PortfolioService } from './core/services/portfolio.service';
import { ThemeService } from './core/services/theme.service';
import { AboutComponent } from './public/about/about.component';
import { ContactComponent } from './public/contact/contact.component';
import { EducationComponent } from './public/education/education.component';
import { ExperienceComponent } from './public/experience/experience.component';
import { HomeComponent } from './public/home/home.component';
import { PrivacyComponent } from './public/privacy/privacy.component';
import { ProjectDetailsComponent } from './public/project-details/project-details.component';
import { ProjectsComponent } from './public/projects/projects.component';
import { SkillsComponent } from './public/skills/skills.component';
import { BarChartComponent } from './shared/components/charts/bar-chart.component';
import { DonutChartComponent } from './shared/components/charts/donut-chart.component';
import { LineChartComponent } from './shared/components/charts/line-chart.component';

describe('Chennappan Portfolio Platform — Comprehensive Test Suite', () => {
  beforeEach(async () => {
    localStorage.clear();
    sessionStorage.clear();
    await TestBed.configureTestingModule({
      imports: [
        App,
        HomeComponent,
        AboutComponent,
        SkillsComponent,
        ExperienceComponent,
        ProjectsComponent,
        ProjectDetailsComponent,
        EducationComponent,
        ContactComponent,
        PrivacyComponent,
        BarChartComponent,
        LineChartComponent,
        DonutChartComponent
      ],
      providers: [
        provideRouter(routes),
        {
          provide: ActivatedRoute,
          useValue: {
            paramMap: of(new Map([['slug', 'sql-server-performance-optimization']])),
            snapshot: { queryParamMap: new Map() }
          }
        }
      ]
    }).compileComponents();
  });

  it('should create the root App component', () => {
    const fixture = TestBed.createComponent(App);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should toggle and persist dark/light theme preferences', () => {
    const themeService = TestBed.inject(ThemeService);
    themeService.setTheme('dark');
    expect(themeService.theme()).toBe('dark');
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    expect(localStorage.getItem('portfolio_theme')).toBe('dark');

    const next = themeService.toggleTheme();
    expect(next).toBe('light');
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
    expect(localStorage.getItem('portfolio_theme')).toBe('light');
  });

  it('should strip undefined properties before Firestore writes', () => {
    const cleaned = stripUndefined({
      title: 'Test Project',
      thumbnailUrl: undefined,
      metricComparison: undefined,
      featured: true
    });
    expect(Object.keys(cleaned)).toEqual(['title', 'featured']);
    expect('thumbnailUrl' in cleaned).toBe(false);
    expect('metricComparison' in cleaned).toBe(false);
  });

  it('should expose verified resume projects and look up SQL tuning case study by slug', () => {
    const portfolio = TestBed.inject(PortfolioService);
    const projects = portfolio.projects();
    expect(projects.length).toBe(4);
    const sqlTuning = portfolio.getProjectBySlug('sql-server-performance-optimization');
    expect(sqlTuning).toBeDefined();
    expect(sqlTuning?.metricComparison?.beforeValue).toBe(90);
    expect(sqlTuning?.metricComparison?.afterValue).toBe(10);
  });

  it('should deduplicate consecutive page_view events, ignore /admin, and honor opt-out', () => {
    const analytics = TestBed.inject(AnalyticsService);
    const spy = vi.spyOn(analytics, 'trackEvent').mockResolvedValue();

    analytics.grantConsent();
    spy.mockClear();

    analytics.trackPageView('/projects');
    analytics.trackPageView('/projects');
    analytics.trackPageView('/admin/dashboard');
    analytics.trackPageView('/skills');

    expect(spy).toHaveBeenCalledTimes(2);
    expect(spy).toHaveBeenNthCalledWith(1, 'page_view', { pagePath: '/projects' });
    expect(spy).toHaveBeenNthCalledWith(2, 'page_view', { pagePath: '/skills' });

    spy.mockClear();
    analytics.optOut();
    expect(analytics.consentState()).toBe('denied');
    analytics.trackPageView('/contact');
    expect(spy).not.toHaveBeenCalled();
  });

  it('should silently block honeypot spam in ContactService', async () => {
    const contact = TestBed.inject(ContactService);
    const result = await contact.submitEnquiry({
      name: 'Bot',
      email: 'bot@spam.example',
      subject: 'Spam',
      message: 'Automated spam payload',
      honeypot: 'http://spam-link.example'
    });
    expect(result.success).toBe(true);
  });

  it('should render all public pages with accurate verified content', () => {
    const home = TestBed.createComponent(HomeComponent);
    home.detectChanges();
    expect(home.nativeElement.textContent).toContain('CHENNAPPAN');
    expect(home.nativeElement.textContent).toContain('90s -> 10s');

    const about = TestBed.createComponent(AboutComponent);
    about.detectChanges();
    expect(about.nativeElement.textContent).toContain('Leiten Technologies');

    const skills = TestBed.createComponent(SkillsComponent);
    skills.detectChanges();
    expect(skills.nativeElement.textContent).toContain('Microsoft SQL Server 2019');
    expect(skills.nativeElement.textContent).not.toContain('%');

    const exp = TestBed.createComponent(ExperienceComponent);
    exp.detectChanges();
    expect(exp.nativeElement.textContent).toContain('Leiten Technologies Pvt. Ltd.');
    expect(exp.nativeElement.textContent).toContain('Travail Technologies Pvt. Ltd.');

    const projs = TestBed.createComponent(ProjectsComponent);
    projs.detectChanges();
    expect(projs.nativeElement.textContent).toContain('External Fiscalization Integration');

    const detail = TestBed.createComponent(ProjectDetailsComponent);
    detail.detectChanges();
    expect(detail.nativeElement.textContent).toContain('SQL Server Performance Optimization');

    const edu = TestBed.createComponent(EducationComponent);
    edu.detectChanges();
    expect(edu.nativeElement.textContent).toContain('National Engineering College');
    expect(edu.nativeElement.textContent).toContain('7.6');

    const privacy = TestBed.createComponent(PrivacyComponent);
    privacy.detectChanges();
    expect(privacy.nativeElement.textContent).toContain('Opt Out of Analytics');
  });

  it('should validate required fields on ContactComponent form', () => {
    const fixture = TestBed.createComponent(ContactComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.form.invalid).toBe(true);
    component.form.patchValue({
      name: 'Recruiter',
      email: 'invalid-email',
      subject: 'Backend Role',
      message: 'Hello Chennappan, we would like to schedule an interview.'
    });
    expect(component.form.controls.email.invalid).toBe(true);

    component.form.controls.email.setValue('recruiter@example.com');
    expect(component.form.valid).toBe(true);
  });

  it('should render SVG charts accurately for Bar, Line, and Donut components', () => {
    const bar = TestBed.createComponent(BarChartComponent);
    bar.componentInstance.data = [
      { label: 'Before', value: 90, displayValue: '90s' },
      { label: 'After', value: 10, displayValue: '10s', highlight: true }
    ];
    bar.detectChanges();
    expect(bar.componentInstance.percent(90)).toBe(100);
    expect(bar.componentInstance.percent(10)).toBe(11);

    const line = TestBed.createComponent(LineChartComponent);
    line.componentInstance.points = [
      { label: '12-01', value: 10, secondaryValue: 25 },
      { label: '12-02', value: 20, secondaryValue: 40 }
    ];
    line.detectChanges();
    expect(line.componentInstance.primaryPath()).toContain('M ');

    const donut = TestBed.createComponent(DonutChartComponent);
    donut.componentInstance.segments = [
      { label: 'Desktop', value: 75 },
      { label: 'Mobile', value: 25 }
    ];
    donut.detectChanges();
    expect(donut.componentInstance.total).toBe(100);
    expect(donut.componentInstance.arcs[0].percent).toBe(75);
  });

  it('should protect /admin via adminGuard and redirect authenticated admins off /admin/login', async () => {
    const nonAdminMock = { readyPromise: Promise.resolve(), isAuthenticatedAdmin: () => false };
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [provideRouter(routes), { provide: AuthService, useValue: nonAdminMock }]
    });
    const blocked = await TestBed.runInInjectionContext(() =>
      adminGuard({} as never, { url: '/admin/messages' } as never)
    );
    expect(blocked.toString()).toContain('/admin/login');

    const adminMock = { readyPromise: Promise.resolve(), isAuthenticatedAdmin: () => true };
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [provideRouter(routes), { provide: AuthService, useValue: adminMock }]
    });
    const allowed = await TestBed.runInInjectionContext(() =>
      adminGuard({} as never, { url: '/admin/messages' } as never)
    );
    expect(allowed).toBe(true);

    const loginRedirect = await TestBed.runInInjectionContext(() =>
      adminLoginRedirectGuard({} as never, { url: '/admin/login' } as never)
    );
    expect(loginRedirect.toString()).toBe('/admin');
  });

  it('should reject sign-in attempts for any email other than chennaoct111020@gmail.com', async () => {
    const authService = TestBed.inject(AuthService);
    const ok = await authService.signInWithEmail('other@example.com', 'SomePass123!');
    expect(ok).toBe(false);
    expect(authService.authError()).toContain('chennaoct111020@gmail.com');
  });
});
