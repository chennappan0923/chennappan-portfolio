import { DatePipe } from '@angular/common';
import { Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { AdminNotificationRecord } from '../../core/models/analytics.model';
import { AdminDataService } from '../../core/services/admin-data.service';
import { SeoService } from '../../core/services/seo.service';
import { IconComponent } from '../../shared/components/icon.component';

@Component({
  selector: 'app-admin-notifications',
  standalone: true,
  imports: [DatePipe, IconComponent],
  template: `
    <div class="admin-page">
      <div class="page-head">
        <div>
          <h1>Admin Notifications <span class="badge mono">ADMIN ONLY</span></h1>
          <p>Real-time alerts when visitors arrive, download your resume, or submit contact enquiries (captured in Firestore).</p>
        </div>
        <div class="head-actions">
          @if (desktopSupported()) {
            <button type="button" class="btn btn-secondary btn-sm" (click)="requestDesktopPermission()">
              <app-icon name="bell" [size]="15" />
              <span>{{ desktopStatusLabel() }}</span>
            </button>
          }
          @if (unreadCount() > 0) {
            <button type="button" class="btn btn-primary btn-sm" (click)="markAllRead()">
              <app-icon name="check" [size]="15" /> Mark All Read ({{ unreadCount() }})
            </button>
          }
        </div>
      </div>

      <div class="filter-bar card">
        <button type="button" class="pill" [class.active]="typeFilter() === 'all'" (click)="typeFilter.set('all')">
          All ({{ notifications().length }})
        </button>
        <button type="button" class="pill" [class.active]="typeFilter() === 'visitor_arrived'" (click)="typeFilter.set('visitor_arrived')">
          Visitors
        </button>
        <button type="button" class="pill" [class.active]="typeFilter() === 'resume_download'" (click)="typeFilter.set('resume_download')">
          Resume Downloads
        </button>
        <button type="button" class="pill" [class.active]="typeFilter() === 'contact_enquiry'" (click)="typeFilter.set('contact_enquiry')">
          Enquiries
        </button>
      </div>

      @if (filtered().length === 0) {
        <div class="empty-state">
          <app-icon name="bell" [size]="24" />
          <p>No admin notifications yet. Visitor arrivals and enquiries will appear here in real time.</p>
        </div>
      } @else {
        <div class="notif-list">
          @for (item of filtered(); track item.id) {
            <article class="card notif-card" [class.unread]="!item.read">
              <div class="notif-main">
                <div class="notif-top">
                  <span class="tag tag-accent mono">{{ item.type }}</span>
                  @if (!item.read) {
                    <span class="unread-dot" title="Unread"></span>
                  }
                  <span class="mono time">{{ item.createdAt | date: 'medium' }}</span>
                </div>
                <h3>{{ item.title }}</h3>
                <p>{{ item.summary }}</p>
                @if (item.anonymousVisitorId) {
                  <small class="mono meta">Visitor: {{ item.anonymousVisitorId }} &bull; Page: {{ item.pagePath }}</small>
                }
              </div>
              <div class="notif-actions">
                @if (!item.read) {
                  <button type="button" class="btn btn-secondary btn-sm" (click)="markRead(item.id)">
                    <app-icon name="check" [size]="14" /> Read
                  </button>
                }
                <button type="button" class="btn btn-danger btn-sm" (click)="remove(item.id)" aria-label="Delete notification">
                  <app-icon name="trash" [size]="14" />
                </button>
              </div>
            </article>
          }
        </div>
      }
    </div>
  `,
  styles: [
    `
      .admin-page { display: flex; flex-direction: column; gap: var(--space-5); }
      .page-head { display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: var(--space-4); }
      .page-head h1 { margin: 0; font-size: var(--text-2xl); display: flex; align-items: center; gap: var(--space-2); flex-wrap: wrap; }
      .page-head p { margin: var(--space-1) 0 0; font-size: var(--text-sm); color: var(--text-secondary); }
      .badge { font-size: 0.7rem; padding: 0.2rem 0.55rem; border-radius: var(--radius-full); background: var(--accent-primary-soft); color: var(--accent-primary); }
      .head-actions { display: flex; flex-wrap: wrap; gap: var(--space-2); }
      .filter-bar { display: flex; flex-wrap: wrap; gap: var(--space-2); padding: var(--space-3); }
      .pill { padding: 0.4rem 0.85rem; border-radius: var(--radius-full); border: 1px solid var(--border-subtle); background: var(--bg-secondary); color: var(--text-secondary); font-size: var(--text-xs); font-weight: 600; }
      .pill.active { background: var(--accent-primary-soft); color: var(--accent-primary); border-color: var(--accent-primary); }
      .notif-list { display: flex; flex-direction: column; gap: var(--space-3); }
      .notif-card { display: flex; justify-content: space-between; align-items: flex-start; gap: var(--space-4); flex-wrap: wrap; }
      .notif-card.unread { border-color: var(--accent-primary); }
      .notif-main { flex: 1; min-width: 240px; }
      .notif-top { display: flex; align-items: center; flex-wrap: wrap; gap: var(--space-2); margin-bottom: var(--space-2); }
      .unread-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--accent-primary); }
      .time { font-size: 0.72rem; color: var(--text-muted); }
      .notif-main h3 { margin: 0; font-size: var(--text-base); }
      .notif-main p { margin: 0.25rem 0; font-size: var(--text-sm); color: var(--text-secondary); }
      .meta { font-size: 0.72rem; color: var(--text-muted); }
      .notif-actions { display: flex; gap: var(--space-2); }
    `
  ]
})
export class AdminNotificationsComponent implements OnInit, OnDestroy {
  private readonly adminData = inject(AdminDataService);
  private readonly seo = inject(SeoService);

  readonly notifications = signal<AdminNotificationRecord[]>([]);
  readonly typeFilter = signal<string>('all');
  readonly desktopPermission = signal<NotificationPermission | 'unsupported'>('default');

  private unsub: (() => void) | null = null;

  readonly unreadCount = computed(() => this.notifications().filter((n) => !n.read).length);
  readonly filtered = computed(() => {
    const f = this.typeFilter();
    return f === 'all' ? this.notifications() : this.notifications().filter((n) => n.type === f);
  });

  readonly desktopSupported = computed(
    () => typeof window !== 'undefined' && 'Notification' in window
  );

  readonly desktopStatusLabel = computed(() => {
    switch (this.desktopPermission()) {
      case 'granted':
        return 'Desktop Alerts On';
      case 'denied':
        return 'Desktop Alerts Blocked';
      default:
        return 'Enable Desktop Alerts';
    }
  });

  ngOnInit(): void {
    this.seo.updatePageMeta({ title: 'Admin Notifications | Console', description: '', noIndex: true });
    if (typeof window !== 'undefined' && 'Notification' in window) {
      this.desktopPermission.set(Notification.permission);
    }
    this.unsub = this.adminData.subscribeAdminNotifications((items) => this.notifications.set(items), 50);
  }

  ngOnDestroy(): void {
    this.unsub?.();
  }

  async requestDesktopPermission(): Promise<void> {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    const perm = await Notification.requestPermission();
    this.desktopPermission.set(perm);
  }

  async markRead(id: string): Promise<void> {
    await this.adminData.markNotificationRead(id);
  }

  async markAllRead(): Promise<void> {
    const ids = this.notifications().filter((n) => !n.read).map((n) => n.id);
    await this.adminData.markAllNotificationsRead(ids);
  }

  async remove(id: string): Promise<void> {
    await this.adminData.deleteNotification(id);
  }
}
