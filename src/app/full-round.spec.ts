import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { vi } from 'vitest';
import { AdminNotificationsComponent } from './admin/notifications/admin-notifications.component';
import { routes } from './app.routes';
import { ALLOWED_ADMIN_EMAIL, AuthService } from './core/auth/auth.service';
import { INITIAL_WEBSITE_SETTINGS } from './core/data/initial-portfolio.data';
import { AdminNotificationRecord, LiveVisitorPresence } from './core/models/analytics.model';
import { AdminDataService } from './core/services/admin-data.service';
import { AnalyticsService } from './core/services/analytics.service';
import { ContactService } from './core/services/contact.service';
import { ResumePreviewService } from './core/services/resume-preview.service';
import { ContactComponent } from './public/contact/contact.component';
import { HomeComponent } from './public/home/home.component';
import { ResumePreviewModalComponent } from './shared/components/resume-preview-modal.component';
import { AdminLayoutComponent } from './shared/layouts/admin-layout.component';

describe('Full-Round Portfolio QA: Public + Admin + Visitor Notifications', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  it('PUBLIC FLOW: fires session_start + page_view on visit, opens resume preview, mailto & WhatsApp links, and submits contact', async () => {
    await TestBed.configureTestingModule({
      imports: [HomeComponent, ContactComponent, ResumePreviewModalComponent],
      providers: [provideRouter(routes)]
    }).compileComponents();

    const analytics = TestBed.inject(AnalyticsService);
    const resumePreview = TestBed.inject(ResumePreviewService);
    const trackSpy = vi.spyOn(analytics, 'trackEvent').mockResolvedValue();

    // 1. Visitor arrives on public portfolio
    analytics.init();
    expect(trackSpy).toHaveBeenCalledWith('session_start', { pagePath: '/' });
    expect(trackSpy).toHaveBeenCalledWith('page_view', { pagePath: '/' });

    // 2. Refreshing in the same tab should NOT fire duplicate session_start
    trackSpy.mockClear();
    analytics.grantConsent();
    expect(trackSpy).not.toHaveBeenCalledWith('session_start', expect.anything());

    // 3. Clicking Resume in Hero opens Resume Preview Modal, and Download inside modal tracks resume_download
    const homeFixture = TestBed.createComponent(HomeComponent);
    const modalFixture = TestBed.createComponent(ResumePreviewModalComponent);
    homeFixture.detectChanges();
    modalFixture.detectChanges();

    const previewBtn = Array.from(
      homeFixture.nativeElement.querySelectorAll('button') as NodeListOf<HTMLButtonElement>
    ).find((b) => b.textContent?.includes('Resume'))!;
    expect(previewBtn).toBeTruthy();
    previewBtn.click();
    modalFixture.detectChanges();
    expect(resumePreview.isOpen()).toBe(true);
    expect(modalFixture.nativeElement.querySelector('iframe.pdf-frame')).toBeTruthy();

    const downloadLink = modalFixture.nativeElement.querySelector('a[download]') as HTMLAnchorElement;
    expect(downloadLink.getAttribute('href')).toContain('Chennappan_Resume.pdf');
    downloadLink.click();
    expect(trackSpy).toHaveBeenCalledWith('resume_download', { label: 'preview_download' });

    // Verify direct mailto & WhatsApp hrefs
    const mailLink = homeFixture.nativeElement.querySelector('a[href^="mailto:"]') as HTMLAnchorElement;
    expect(mailLink.getAttribute('href')).toContain('mailto:chennaoct111020@gmail.com');
    const waLink = homeFixture.nativeElement.querySelector('a[href^="https://wa.me/"]') as HTMLAnchorElement;
    expect(waLink.getAttribute('href')).toContain('https://wa.me/916369042612');

    // 4. Submitting Contact form triggers contact_form_submit via ContactService
    const contactService = TestBed.inject(ContactService);
    const submitSpy = vi
      .spyOn(contactService, 'submitEnquiry')
      .mockResolvedValue({ success: true, message: 'Stored securely.' });

    const contactFixture = TestBed.createComponent(ContactComponent);
    contactFixture.detectChanges();
    contactFixture.componentInstance.form.patchValue({
      name: 'Priya Recruiter',
      email: 'priya@techcorp.com',
      company: 'TechCorp',
      subject: 'SQL Server & .NET Interview',
      message: 'We would like to discuss a Backend Developer role in Chennai.'
    });
    await contactFixture.componentInstance.onSubmit();
    expect(submitSpy).toHaveBeenCalledTimes(1);
    expect(contactFixture.componentInstance.feedback()?.success).toBe(true);
  });

  it('ADMIN SECURITY: redirects all admin routes to /admin/login when unauthenticated, and mounts all admin routes when verified', async () => {
    // 1. Unauthenticated / non-admin check across all admin paths
    const unauthMock = {
      readyPromise: Promise.resolve(),
      isAuthenticatedAdmin: () => false,
      currentUser: () => null,
      authError: () => null,
      authLoading: () => false
    };

    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      providers: [provideRouter(routes), { provide: AuthService, useValue: unauthMock }]
    }).compileComponents();

    const unauthHarness = await RouterTestingHarness.create();
    const unauthRouter = TestBed.inject(Router);
    for (const path of [
      '/admin',
      '/admin/notifications',
      '/admin/visitors',
      '/admin/analytics',
      '/admin/projects',
      '/admin/experiences',
      '/admin/skills',
      '/admin/messages',
      '/admin/resume',
      '/admin/settings'
    ]) {
      await unauthHarness.navigateByUrl(path);
      expect(unauthRouter.url).toContain('/admin/login');
    }

    // 2. Authenticated verified admin check across all admin routes
    let notifCb: ((items: AdminNotificationRecord[]) => void) | null = null;
    let presenceCb: ((items: LiveVisitorPresence[]) => void) | null = null;

    const adminDataMock = {
      getDailyAnalyticsRange: vi.fn().mockResolvedValue([]),
      listAllProjects: vi.fn().mockResolvedValue([]),
      listAllExperiences: vi.fn().mockResolvedValue([]),
      listAllSkills: vi.fn().mockResolvedValue([]),
      listContactMessages: vi.fn().mockResolvedValue([]),
      getWebsiteSettings: vi.fn().mockResolvedValue(INITIAL_WEBSITE_SETTINGS),
      getPaginatedVisitorEvents: vi
        .fn()
        .mockResolvedValue({ items: [], lastDoc: null, hasMore: false }),
      subscribeLiveVisitors: vi.fn((cb: (items: LiveVisitorPresence[]) => void) => {
        presenceCb = cb;
        cb([]);
        return () => {};
      }),
      subscribeAdminNotifications: vi.fn((cb: (items: AdminNotificationRecord[]) => void) => {
        notifCb = cb;
        cb([]);
        return () => {};
      })
    };

    const adminAuthMock = {
      readyPromise: Promise.resolve(),
      isAuthenticatedAdmin: () => true,
      currentUser: () => ({ email: ALLOWED_ADMIN_EMAIL, emailVerified: true }),
      logout: vi.fn().mockResolvedValue(undefined)
    };

    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      providers: [
        provideRouter(routes),
        { provide: AuthService, useValue: adminAuthMock },
        { provide: AdminDataService, useValue: adminDataMock }
      ]
    }).compileComponents();

    const adminHarness = await RouterTestingHarness.create();
    await adminHarness.navigateByUrl('/admin');
    expect(adminHarness.routeNativeElement?.textContent).toContain('Admin Dashboard Overview');

    await adminHarness.navigateByUrl('/admin/notifications');
    expect(adminHarness.routeNativeElement?.textContent).toContain('Admin Notifications');

    await adminHarness.navigateByUrl('/admin/visitors');
    expect(adminHarness.routeNativeElement?.textContent).toContain('Live Visitor Activity');

    await adminHarness.navigateByUrl('/admin/analytics');
    expect(adminHarness.routeNativeElement?.textContent).toContain('Analytics Reports');

    await adminHarness.navigateByUrl('/admin/projects');
    expect(adminHarness.routeNativeElement?.textContent).toContain('Project Management');

    await adminHarness.navigateByUrl('/admin/experiences');
    expect(adminHarness.routeNativeElement?.textContent).toContain('Experience Management');

    await adminHarness.navigateByUrl('/admin/skills');
    expect(adminHarness.routeNativeElement?.textContent).toContain('Skills Management');

    await adminHarness.navigateByUrl('/admin/messages');
    expect(adminHarness.routeNativeElement?.textContent).toContain('Contact Enquiries');

    await adminHarness.navigateByUrl('/admin/resume');
    expect(adminHarness.routeNativeElement?.textContent).toContain('Resume Management');

    await adminHarness.navigateByUrl('/admin/settings');
    expect(adminHarness.routeNativeElement?.textContent).toContain('Website & Profile Settings');

    expect(notifCb).toBeTruthy();
    expect(presenceCb).toBeTruthy();
  }, 15_000);

  it('NOTIFICATION FLOW: alerts admin with toast + unread badge when a new visitor views the portfolio', async () => {
    let notifCallback!: (items: AdminNotificationRecord[]) => void;
    let presenceCallback!: (items: LiveVisitorPresence[]) => void;

    const markReadSpy = vi.fn().mockResolvedValue(undefined);
    const markAllSpy = vi.fn().mockResolvedValue(undefined);
    const deleteSpy = vi.fn().mockResolvedValue(undefined);

    const adminDataMock = {
      subscribeAdminNotifications: vi.fn((cb: (items: AdminNotificationRecord[]) => void) => {
        notifCallback = cb;
        return () => {};
      }),
      subscribeLiveVisitors: vi.fn((cb: (items: LiveVisitorPresence[]) => void) => {
        presenceCallback = cb;
        return () => {};
      }),
      markNotificationRead: markReadSpy,
      markAllNotificationsRead: markAllSpy,
      deleteNotification: deleteSpy
    };

    const adminAuthMock = {
      readyPromise: Promise.resolve(),
      isAuthenticatedAdmin: () => true,
      currentUser: () => ({ email: ALLOWED_ADMIN_EMAIL, emailVerified: true }),
      logout: vi.fn().mockResolvedValue(undefined)
    };

    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [AdminLayoutComponent, AdminNotificationsComponent],
      providers: [
        provideRouter(routes),
        { provide: AuthService, useValue: adminAuthMock },
        { provide: AdminDataService, useValue: adminDataMock }
      ]
    }).compileComponents();

    const layoutFixture = TestBed.createComponent(AdminLayoutComponent);
    layoutFixture.detectChanges();

    // Initial snapshot should NOT trigger a toast
    const historical: AdminNotificationRecord = {
      id: 'notif-old',
      type: 'visitor_arrived',
      title: 'New visitor on /',
      summary: 'desktop • Chrome (Windows)',
      read: true,
      createdAt: new Date(Date.now() - 600_000).toISOString()
    };
    notifCallback([historical]);
    presenceCallback([]);
    layoutFixture.detectChanges();
    expect(layoutFixture.componentInstance.latestToast()).toBeNull();
    expect(layoutFixture.componentInstance.unreadCount()).toBe(0);

    // New visitor arrives -> Firestore adminNotifications receives unread document
    const incoming: AdminNotificationRecord = {
      id: 'notif-new-1',
      type: 'visitor_arrived',
      title: 'New visitor on /projects',
      summary: 'mobile • Chrome (Android) • Region: IN',
      anonymousVisitorId: 'v_abc123',
      pagePath: '/projects',
      read: false,
      createdAt: new Date().toISOString()
    };
    notifCallback([incoming, historical]);
    layoutFixture.detectChanges();

    expect(layoutFixture.componentInstance.unreadCount()).toBe(1);
    expect(layoutFixture.componentInstance.latestToast()?.title).toBe('New visitor on /projects');
    expect(layoutFixture.nativeElement.querySelector('.notif-badge')?.textContent?.trim()).toBe('1');
    expect(layoutFixture.nativeElement.querySelector('.admin-toast')?.textContent).toContain(
      'New visitor on /projects'
    );

    // Dismiss toast and verify RTDB live-visitor arrival fallback also triggers alert
    layoutFixture.componentInstance.latestToast.set(null);
    presenceCallback([
      {
        sessionId: 's_live_99',
        anonymousVisitorId: 'v_live_99',
        currentPage: '/experience',
        deviceCategory: 'desktop',
        browser: 'Edge',
        os: 'Windows',
        approximateLocation: 'Asia/Calcutta',
        sessionStartMs: Date.now(),
        lastActivityMs: Date.now(),
        online: true
      }
    ]);
    layoutFixture.detectChanges();
    expect(layoutFixture.componentInstance.latestToast()?.title).toBe('Live visitor on /experience');

    // Verify AdminNotificationsComponent filtering & read actions
    const notifFixture = TestBed.createComponent(AdminNotificationsComponent);
    notifFixture.detectChanges();
    notifCallback([incoming, historical]);
    notifFixture.detectChanges();

    expect(notifFixture.componentInstance.unreadCount()).toBe(1);
    await notifFixture.componentInstance.markRead('notif-new-1');
    expect(markReadSpy).toHaveBeenCalledWith('notif-new-1');

    await notifFixture.componentInstance.markAllRead();
    expect(markAllSpy).toHaveBeenCalledWith(['notif-new-1']);

    await notifFixture.componentInstance.remove('notif-old');
    expect(deleteSpy).toHaveBeenCalledWith('notif-old');
  });
});
