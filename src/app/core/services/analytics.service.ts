import { isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { logEvent } from 'firebase/analytics';
import { onDisconnect, ref, remove, serverTimestamp, set, update } from 'firebase/database';
import { addDoc, collection, serverTimestamp as firestoreServerTimestamp } from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';
import { filter } from 'rxjs';
import {
  AnalyticsEventName,
  DeviceCategory,
  VisitorEventPayload
} from '../models/analytics.model';
import { FirebaseClientService } from './firebase-client.service';

const VISITOR_ID_KEY = 'portfolio_anonymous_vid';
const SESSION_ID_KEY = 'portfolio_session_id';
const CONSENT_KEY = 'portfolio_analytics_consent'; // 'granted' | 'denied'

@Injectable({ providedIn: 'root' })
export class AnalyticsService {
  private readonly fb = inject(FirebaseClientService);
  private readonly router = inject(Router);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  readonly consentState = signal<'pending' | 'granted' | 'denied'>('pending');
  readonly anonymousVisitorId = signal<string>('ssr-visitor');
  readonly sessionId = signal<string>('ssr-session');

  private initialized = false;
  private sessionStarted = false;
  private sessionEndSent = false;
  private lastTrackedPath = '';
  private sessionStartMs = Date.now();
  private heartbeatTimer: ReturnType<typeof setInterval> | null = null;
  private utmParams: { source: string | null; medium: string | null; campaign: string | null } = {
    source: null,
    medium: null,
    campaign: null
  };

  init(): void {
    if (!this.isBrowser || this.initialized) {
      return;
    }
    this.initialized = true;

    this.anonymousVisitorId.set(this.getOrCreateVisitorId());
    this.sessionId.set(this.getOrCreateSessionId());
    this.utmParams = this.extractUtmParams();
    this.sessionStartMs = Date.now();

    const savedConsent = this.readConsent();
    this.consentState.set(savedConsent);

    if (savedConsent !== 'denied') {
      void this.enableTrackingPipelines();
    }

    // Track SPA route navigation without duplicate page_view calls
    this.router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe((event) => {
        const cleanPath = event.urlAfterRedirects.split('?')[0].split('#')[0] || '/';
        if (cleanPath.startsWith('/admin')) {
          return;
        }
        this.trackPageView(cleanPath);
      });

    const sendSessionEnd = () => {
      if (this.consentState() === 'denied' || this.sessionEndSent) {
        return;
      }
      this.sessionEndSent = true;
      const engagementSeconds = Math.max(
        1,
        Math.round((Date.now() - this.sessionStartMs) / 1000)
      );
      void this.trackEvent('session_end', {
        pagePath: this.lastTrackedPath || window.location.pathname,
        engagementSeconds
      });
    };

    window.addEventListener('pagehide', sendSessionEnd);
    window.addEventListener('beforeunload', sendSessionEnd);
  }

  grantConsent(): void {
    this.saveConsent('granted');
    this.consentState.set('granted');
    void this.enableTrackingPipelines();
  }

  optOut(): void {
    this.saveConsent('denied');
    this.consentState.set('denied');
    this.sessionStarted = false;
    try {
      sessionStorage.removeItem('portfolio_session_started');
    } catch {
      // ignore
    }
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }
    void this.fb.getAnalyticsInstance(false);
    this.clearPresence();
  }

  resetConsentPrompt(): void {
    if (!this.isBrowser) {
      return;
    }
    try {
      localStorage.removeItem(CONSENT_KEY);
    } catch {
      // ignore
    }
    this.consentState.set('pending');
  }

  trackPageView(pagePath: string): void {
    if (!this.isBrowser || this.consentState() === 'denied') {
      return;
    }
    if (pagePath.startsWith('/admin') || pagePath === this.lastTrackedPath) {
      return;
    }
    this.lastTrackedPath = pagePath;
    void this.trackEvent('page_view', { pagePath });
    this.updatePresencePage(pagePath);
  }

  async trackEvent(
    eventName: AnalyticsEventName,
    extras?: {
      pagePath?: string;
      projectSlug?: string;
      label?: string;
      engagementSeconds?: number;
    }
  ): Promise<void> {
    if (!this.isBrowser || this.consentState() === 'denied') {
      return;
    }

    const pagePath = extras?.pagePath ?? (window.location.pathname || '/');
    const payload: VisitorEventPayload = {
      eventName,
      anonymousVisitorId: this.anonymousVisitorId(),
      sessionId: this.sessionId(),
      pagePath,
      deviceCategory: this.detectDeviceCategory(),
      browser: this.detectBrowser(),
      os: this.detectOs(),
      referrer: document.referrer ? this.sanitizeReferrer(document.referrer) : null,
      utmSource: this.utmParams.source,
      utmMedium: this.utmParams.medium,
      utmCampaign: this.utmParams.campaign,
      projectSlug: extras?.projectSlug ?? null,
      label: extras?.label ?? null,
      engagementSeconds: extras?.engagementSeconds,
      timestampMs: Date.now()
    };

    try {
      const ga = await this.fb.getAnalyticsInstance(this.consentState() !== 'denied');
      if (ga) {
        logEvent(ga, eventName as string, {
          page_path: payload.pagePath,
          project_slug: payload.projectSlug ?? undefined,
          label: payload.label ?? undefined
        });
      }
    } catch {
      // Ignore GA4 failures when blocked by adblockers
    }

    try {
      const ingest = httpsCallable<VisitorEventPayload, { ok: boolean }>(
        this.fb.functions,
        'ingestVisitorEvent'
      );
      await ingest(payload);
    } catch {
      // Fallback for Spark plan / environments where Cloud Functions are not deployed yet
      await this.writeValidatedFallbackEvent(payload);
    }
  }

  private async writeValidatedFallbackEvent(payload: VisitorEventPayload): Promise<void> {
    try {
      const eventDoc: Record<string, unknown> = {
        eventName: payload.eventName,
        anonymousVisitorId: payload.anonymousVisitorId,
        sessionId: payload.sessionId,
        pagePath: payload.pagePath,
        deviceCategory: payload.deviceCategory,
        browser: payload.browser,
        os: payload.os,
        referrer: payload.referrer,
        utmSource: payload.utmSource,
        utmMedium: payload.utmMedium,
        utmCampaign: payload.utmCampaign,
        projectSlug: payload.projectSlug ?? null,
        label: payload.label ?? null,
        engagementSeconds: payload.engagementSeconds ?? 0,
        timestampMs: payload.timestampMs,
        createdAt: firestoreServerTimestamp()
      };
      await addDoc(collection(this.fb.firestore, 'visitorEvents'), eventDoc);

      if (payload.eventName === 'session_start' || payload.eventName === 'resume_download') {
        const isResume = payload.eventName === 'resume_download';
        const region = this.getApproximateTimezoneRegion();
        await addDoc(collection(this.fb.firestore, 'adminNotifications'), {
          type: isResume ? 'resume_download' : 'visitor_arrived',
          title: isResume ? 'Resume downloaded' : `New visitor on ${payload.pagePath}`,
          summary: `${payload.deviceCategory} • ${payload.browser} (${payload.os}) • ${region}${
            payload.referrer ? ` • Ref: ${payload.referrer}` : ''
          }`.slice(0, 240),
          anonymousVisitorId: payload.anonymousVisitorId,
          sessionId: payload.sessionId,
          pagePath: payload.pagePath,
          deviceCategory: payload.deviceCategory,
          browser: payload.browser,
          os: payload.os,
          country: region,
          referrer: payload.referrer,
          read: false,
          createdAt: firestoreServerTimestamp()
        });
      }
    } catch {
      // Fail gracefully if Firestore rules are not deployed yet
    }
  }

  private enableTrackingPipelines(): void {
    void this.fb.getAnalyticsInstance(true);

    const currentPath = (window.location.pathname || '/').split('#')[0];
    const alreadyStartedInTab = this.hasSessionStartedInStorage();
    if (!currentPath.startsWith('/admin')) {
      if (!this.sessionStarted && !alreadyStartedInTab) {
        this.sessionStarted = true;
        this.markSessionStartedInStorage();
        void this.trackEvent('session_start', { pagePath: currentPath });
      } else {
        this.sessionStarted = true;
      }
      this.trackPageView(currentPath);
      this.startPresenceHeartbeat(currentPath);
    }
  }

  private startPresenceHeartbeat(initialPath: string): void {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer);
    }

    const presenceRef = ref(this.fb.rtdb, `presence/sessions/${this.sessionId()}`);
    const payload = {
      sessionId: this.sessionId(),
      anonymousVisitorId: this.anonymousVisitorId(),
      currentPage: initialPath,
      deviceCategory: this.detectDeviceCategory(),
      browser: this.detectBrowser(),
      os: this.detectOs(),
      approximateLocation: this.getApproximateTimezoneRegion(),
      sessionStartMs: this.sessionStartMs,
      lastActivityMs: serverTimestamp(),
      online: true
    };

    try {
      void onDisconnect(presenceRef).remove();
      void set(presenceRef, payload);
    } catch {
      // Ignore if RTDB is unavailable
    }

    this.heartbeatTimer = setInterval(() => {
      if (this.consentState() === 'denied' || document.visibilityState === 'hidden') {
        return;
      }
      try {
        void update(presenceRef, {
          currentPage: this.lastTrackedPath || window.location.pathname || '/',
          lastActivityMs: serverTimestamp(),
          online: true
        });
      } catch {
        // Ignore transient RTDB disconnect
      }
    }, 30_000);
  }

  private updatePresencePage(pagePath: string): void {
    if (this.consentState() === 'denied' || pagePath.startsWith('/admin')) {
      return;
    }
    try {
      const presenceRef = ref(this.fb.rtdb, `presence/sessions/${this.sessionId()}`);
      void update(presenceRef, {
        currentPage: pagePath,
        lastActivityMs: serverTimestamp(),
        online: true
      });
    } catch {
      // Ignore
    }
  }

  private clearPresence(): void {
    try {
      const presenceRef = ref(this.fb.rtdb, `presence/sessions/${this.sessionId()}`);
      void remove(presenceRef);
    } catch {
      // Ignore
    }
  }

  private getOrCreateVisitorId(): string {
    try {
      const existing = localStorage.getItem(VISITOR_ID_KEY);
      if (existing) {
        return existing;
      }
      const created = `v_${crypto.randomUUID().replace(/-/g, '').slice(0, 16)}`;
      localStorage.setItem(VISITOR_ID_KEY, created);
      return created;
    } catch {
      return `v_${Math.random().toString(36).slice(2, 14)}`;
    }
  }

  private getOrCreateSessionId(): string {
    try {
      const existing = sessionStorage.getItem(SESSION_ID_KEY);
      if (existing) {
        return existing;
      }
      const created = `s_${crypto.randomUUID().replace(/-/g, '').slice(0, 16)}`;
      sessionStorage.setItem(SESSION_ID_KEY, created);
      return created;
    } catch {
      return `s_${Math.random().toString(36).slice(2, 14)}`;
    }
  }

  private hasSessionStartedInStorage(): boolean {
    try {
      return sessionStorage.getItem('portfolio_session_started') === '1';
    } catch {
      return false;
    }
  }

  private markSessionStartedInStorage(): void {
    try {
      sessionStorage.setItem('portfolio_session_started', '1');
    } catch {
      // ignore
    }
  }

  private readConsent(): 'pending' | 'granted' | 'denied' {
    try {
      const val = localStorage.getItem(CONSENT_KEY);
      if (val === 'granted' || val === 'denied') {
        return val;
      }
      return 'pending';
    } catch {
      return 'pending';
    }
  }

  private saveConsent(state: 'granted' | 'denied'): void {
    try {
      localStorage.setItem(CONSENT_KEY, state);
    } catch {
      // ignore
    }
  }

  private extractUtmParams(): { source: string | null; medium: string | null; campaign: string | null } {
    try {
      const params = new URLSearchParams(window.location.search);
      return {
        source: params.get('utm_source')?.slice(0, 64) ?? null,
        medium: params.get('utm_medium')?.slice(0, 64) ?? null,
        campaign: params.get('utm_campaign')?.slice(0, 64) ?? null
      };
    } catch {
      return { source: null, medium: null, campaign: null };
    }
  }

  private sanitizeReferrer(raw: string): string | null {
    try {
      const url = new URL(raw);
      if (url.hostname === window.location.hostname) {
        return null;
      }
      return url.hostname;
    } catch {
      return null;
    }
  }

  private detectDeviceCategory(): DeviceCategory {
    const width = window.innerWidth;
    if (width <= 767) {
      return 'mobile';
    }
    if (width <= 1024) {
      return 'tablet';
    }
    return 'desktop';
  }

  private detectBrowser(): string {
    const ua = navigator.userAgent;
    if (ua.includes('Edg/')) return 'Edge';
    if (ua.includes('Chrome/') && !ua.includes('Edg/')) return 'Chrome';
    if (ua.includes('Firefox/')) return 'Firefox';
    if (ua.includes('Safari/') && !ua.includes('Chrome/')) return 'Safari';
    return 'Other';
  }

  private detectOs(): string {
    const ua = navigator.userAgent;
    if (ua.includes('Windows')) return 'Windows';
    if (ua.includes('Mac OS')) return 'macOS';
    if (ua.includes('Android')) return 'Android';
    if (ua.includes('iPhone') || ua.includes('iPad')) return 'iOS';
    if (ua.includes('Linux')) return 'Linux';
    return 'Other';
  }

  private getApproximateTimezoneRegion(): string {
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      return tz ? tz.replace('_', ' ') : 'Unknown Region';
    } catch {
      return 'Unknown Region';
    }
  }
}
