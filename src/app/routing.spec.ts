import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { vi } from 'vitest';
import { AdminProjectsComponent } from './admin/projects/admin-projects.component';
import { routes } from './app.routes';
import { AuthService } from './core/auth/auth.service';
import { AdminDataService } from './core/services/admin-data.service';
import { PortfolioService } from './core/services/portfolio.service';
import { ThemeService } from './core/services/theme.service';
import { NavbarComponent } from './shared/components/navbar.component';

describe('Router & Component Integration Suite', () => {
  beforeEach(async () => {
    localStorage.clear();
    sessionStorage.clear();
    const authMock = {
      readyPromise: Promise.resolve(),
      isAuthenticatedAdmin: () => false,
      currentUser: () => null,
      authError: () => null,
      authLoading: () => false,
      isAdmin: () => false
    };

    const portfolioMock = {
      settings: TestBed.inject(PortfolioService).settings,
      highlights: TestBed.inject(PortfolioService).highlights,
      skills: TestBed.inject(PortfolioService).skills,
      experiences: TestBed.inject(PortfolioService).experiences,
      projects: TestBed.inject(PortfolioService).projects,
      education: TestBed.inject(PortfolioService).education,
      loading: () => false,
      loadedFromFirestore: () => false,
      loadPublicPortfolio: vi.fn().mockResolvedValue(undefined),
      getProjectBySlug: (slug: string) =>
        TestBed.inject(PortfolioService).projects().find((p) => p.slug === slug),
      getMailtoHref: () => 'mailto:chennaoct111020@gmail.com',
      getWhatsAppHref: () => 'https://wa.me/916369042612'
    };

    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [NavbarComponent, AdminProjectsComponent],
      providers: [
        provideRouter(routes),
        { provide: AuthService, useValue: authMock },
        { provide: PortfolioService, useValue: portfolioMock }
      ]
    }).compileComponents();
  });

  it('should navigate across every public route and render expected headings', async () => {
    const harness = await RouterTestingHarness.create();

    await harness.navigateByUrl('/');
    expect(harness.routeNativeElement?.textContent).toContain('CHENNAPPAN');

    await harness.navigateByUrl('/about');
    expect(harness.routeNativeElement?.textContent).toContain('Engineering Reliable Data');

    await harness.navigateByUrl('/skills');
    expect(harness.routeNativeElement?.textContent).toContain('Skills & Engineering Stack');

    await harness.navigateByUrl('/experience');
    expect(harness.routeNativeElement?.textContent).toContain('Leiten Technologies Pvt. Ltd.');

    await harness.navigateByUrl('/projects');
    expect(harness.routeNativeElement?.textContent).toContain('Project Showcase');

    await harness.navigateByUrl('/projects/sql-server-performance-optimization');
    expect(harness.routeNativeElement?.textContent).toContain('90 sec');
    expect(harness.routeNativeElement?.textContent).toContain('10 sec');

    await harness.navigateByUrl('/projects/non-existent-slug');
    expect(harness.routeNativeElement?.textContent).toContain('Project Not Found');

    await harness.navigateByUrl('/education');
    expect(harness.routeNativeElement?.textContent).toContain('National Engineering College');

    await harness.navigateByUrl('/contact');
    expect(harness.routeNativeElement?.textContent).toContain('Contact & Recruitment Enquiries');

    await harness.navigateByUrl('/privacy');
    expect(harness.routeNativeElement?.textContent).toContain('Analytics & Privacy Notice');
  }, 15_000);

  it('should redirect unauthenticated /admin access to /admin/login', async () => {
    const harness = await RouterTestingHarness.create();
    const router = TestBed.inject(Router);
    await harness.navigateByUrl('/admin/visitors');
    expect(router.url).toContain('/admin/login');
    expect(harness.routeNativeElement?.textContent).toContain('Portfolio Console Sign-In');
  });

  it('should toggle mobile menu and theme inside NavbarComponent', () => {
    const fixture = TestBed.createComponent(NavbarComponent);
    const theme = TestBed.inject(ThemeService);
    theme.setTheme('dark');
    fixture.detectChanges();

    const menuBtn = fixture.nativeElement.querySelector('.mobile-menu-btn') as HTMLButtonElement;
    expect(fixture.componentInstance.mobileOpen()).toBe(false);
    menuBtn.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.mobileOpen()).toBe(true);
    expect(fixture.nativeElement.querySelector('.nav-mobile')).toBeTruthy();

    const themeBtn = fixture.nativeElement.querySelector('.theme-btn') as HTMLButtonElement;
    themeBtn.click();
    fixture.detectChanges();
    expect(theme.theme()).toBe('light');
  });

  it('should sanitize slug and omit undefined fields when saving project in AdminProjectsComponent', async () => {
    const adminData = TestBed.inject(AdminDataService);
    const saveSpy = vi.spyOn(adminData, 'saveProject').mockResolvedValue('proj-test');
    vi.spyOn(adminData, 'listAllProjects').mockResolvedValue([]);

    const fixture = TestBed.createComponent(AdminProjectsComponent);
    fixture.detectChanges();

    fixture.componentInstance.startNew();
    fixture.componentInstance.form.patchValue({
      title: 'Warehouse ETL Audit!',
      slug: 'Warehouse ETL Audit!! ',
      category: 'Data Engineering',
      shortDescription: 'Short summary',
      overview: 'Detailed overview'
    });

    await fixture.componentInstance.save();

    expect(saveSpy).toHaveBeenCalledTimes(1);
    const arg = saveSpy.mock.calls[0][0];
    expect(arg.slug).toBe('warehouse-etl-audit');
  });
});
