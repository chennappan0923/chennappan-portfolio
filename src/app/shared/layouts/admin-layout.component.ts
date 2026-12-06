import { Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { AdminNotificationRecord } from '../../core/models/analytics.model';
import { AdminDataService } from '../../core/services/admin-data.service';
import { IconComponent, IconName } from '../components/icon.component';
import { ThemeToggleComponent } from '../components/theme-toggle.component';

interface AdminNavLink {
  label: string;
  path: string;
  icon: IconName;
  exact?: boolean;
}

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, IconComponent, ThemeToggleComponent],
  template: `
    <div class="admin-shell">
      <aside class="sidebar" [class.open]="sidebarOpen()">
        <div class="sidebar-top">
          <a routerLink="/admin" class="admin-brand" (click)="sidebarOpen.set(false)">
            <span class="mono badge">ADMIN</span>
            <strong>Portfolio Console</strong>
          </a>
          <button type="button" class="close-btn" (click)="sidebarOpen.set(false)" aria-label="Close sidebar">
            <app-icon name="x" [size]="18" />
          </button>
        </div>

        <nav class="sidebar-nav" aria-label="Admin Navigation">
          @for (item of links; track item.path) {
            <a
              [routerLink]="item.path"
              routerLinkActive="active"
              [routerLinkActiveOptions]="{ exact: item.exact ?? false }"
              class="side-link"
              (click)="sidebarOpen.set(false)"
            >
              <app-icon [name]="item.icon" [size]="17" />
              <span>{{ item.label }}</span>
            </a>
          }
        </nav>

        <div class="sidebar-footer">
          <a routerLink="/" class="side-link">
            <app-icon name="external-link" [size]="16" />
            <span>View Public Site</span>
          </a>
          <button type="button" class="side-link logout-btn" (click)="onLogout()">
            <app-icon name="log-out" [size]="16" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <div class="admin-main">
        <header class="admin-topbar">
          <div class="topbar-left">
            <button type="button" class="menu-btn" (click)="sidebarOpen.set(!sidebarOpen())" aria-label="Open menu">
              <app-icon name="menu" [size]="20" />
            </button>
            <span class="user-pill mono">
              {{ auth.currentUser()?.email }}
            </span>
          </div>
          <div class="topbar-right">
            <a routerLink="/admin/notifications" class="notif-btn" aria-label="Admin notifications">
              <app-icon name="bell" [size]="18" />
              @if (unreadCount() > 0) {
                <span class="notif-badge mono">{{ unreadCount() > 99 ? '99+' : unreadCount() }}</span>
              }
            </a>
            <app-theme-toggle />
          </div>
        </header>

        @if (latestToast()) {
          <div class="admin-toast card" role="status">
            <app-icon name="bell" [size]="16" />
            <div class="toast-copy">
              <strong>{{ latestToast()!.title }}</strong>
              <span>{{ latestToast()!.summary }}</span>
            </div>
            <button type="button" class="btn btn-ghost btn-sm" (click)="latestToast.set(null)">Dismiss</button>
          </div>
        }

        <main class="admin-content">
          <router-outlet />
        </main>
      </div>
    </div>
  `,
  styles: [
    `
      .admin-shell {
        min-height: 100dvh;
        display: flex;
        background: var(--bg-primary);
      }
      .sidebar {
        width: var(--sidebar-width);
        background: var(--bg-secondary);
        border-right: 1px solid var(--border-subtle);
        display: flex;
        flex-direction: column;
        position: sticky;
        top: 0;
        height: 100dvh;
        z-index: var(--z-drawer);
        flex-shrink: 0;
      }
      .sidebar-top {
        padding: var(--space-5);
        border-bottom: 1px solid var(--border-subtle);
        display: flex;
        align-items: center;
        justify-content: space-between;
      }
      .admin-brand {
        display: flex;
        align-items: center;
        gap: var(--space-2);
        color: var(--text-primary);
      }
      .badge {
        padding: 0.2rem 0.5rem;
        border-radius: var(--radius-sm);
        background: var(--accent-primary-soft);
        color: var(--accent-primary);
        font-size: 0.7rem;
        font-weight: 700;
      }
      .close-btn,
      .menu-btn {
        display: none;
        background: transparent;
        border: 1px solid var(--border-subtle);
        color: var(--text-primary);
        border-radius: var(--radius-md);
        width: 34px;
        height: 34px;
        align-items: center;
        justify-content: center;
      }
      .sidebar-nav {
        flex: 1;
        overflow-y: auto;
        padding: var(--space-4);
        display: flex;
        flex-direction: column;
        gap: 0.25rem;
      }
      .side-link {
        display: flex;
        align-items: center;
        gap: var(--space-3);
        padding: 0.65rem 0.85rem;
        border-radius: var(--radius-md);
        font-size: var(--text-sm);
        font-weight: 500;
        color: var(--text-secondary);
        border: none;
        background: transparent;
        width: 100%;
        text-align: left;
        transition: all var(--transition-fast);
      }
      .side-link:hover,
      .side-link.active {
        background: var(--bg-hover);
        color: var(--accent-primary);
      }
      .sidebar-footer {
        padding: var(--space-4);
        border-top: 1px solid var(--border-subtle);
        display: flex;
        flex-direction: column;
        gap: 0.25rem;
      }
      .logout-btn:hover {
        color: var(--danger);
        background: var(--danger-soft);
      }
      .admin-main {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
      }
      .admin-topbar {
        height: 64px;
        padding-inline: var(--space-6);
        border-bottom: 1px solid var(--border-subtle);
        background: var(--bg-glass);
        backdrop-filter: blur(10px);
        display: flex;
        align-items: center;
        justify-content: space-between;
        position: sticky;
        top: 0;
        z-index: var(--z-sticky);
      }
      .topbar-left {
        display: flex;
        align-items: center;
        gap: var(--space-3);
      }
      .user-pill {
        font-size: var(--text-xs);
        color: var(--text-secondary);
        background: var(--bg-card);
        padding: 0.35rem 0.75rem;
        border-radius: var(--radius-full);
        border: 1px solid var(--border-subtle);
        max-width: min(220px, 48vw);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .topbar-right {
        display: flex;
        align-items: center;
        gap: var(--space-2);
      }
      .notif-btn {
        position: relative;
        width: 38px;
        height: 38px;
        border-radius: var(--radius-md);
        border: 1px solid var(--border-subtle);
        background: var(--bg-card);
        color: var(--text-secondary);
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }
      .notif-btn:hover {
        color: var(--accent-primary);
        border-color: var(--accent-primary);
      }
      .notif-badge {
        position: absolute;
        top: -5px;
        right: -5px;
        min-width: 18px;
        height: 18px;
        padding-inline: 4px;
        border-radius: var(--radius-full);
        background: var(--danger);
        color: #fff;
        font-size: 0.65rem;
        font-weight: 700;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }
      .admin-toast {
        position: fixed;
        bottom: var(--space-4);
        right: var(--space-4);
        z-index: var(--z-toast);
        width: min(380px, calc(100vw - 2rem));
        display: flex;
        align-items: center;
        gap: var(--space-3);
        border-color: var(--accent-primary);
        box-shadow: var(--shadow-lg);
      }
      .toast-copy {
        flex: 1;
        display: flex;
        flex-direction: column;
        font-size: var(--text-xs);
      }
      .toast-copy span {
        color: var(--text-secondary);
      }
      .admin-content {
        padding: var(--space-6);
        max-width: 1320px;
        width: 100%;
        margin-inline: auto;
      }
      @media (max-width: 960px) {
        .sidebar {
          position: fixed;
          left: -100%;
          transition: left var(--transition-base);
        }
        .sidebar.open {
          left: 0;
        }
        .close-btn,
        .menu-btn {
          display: inline-flex;
        }
        .topbar-right {
        display: flex;
        align-items: center;
        gap: var(--space-2);
      }
      .notif-btn {
        position: relative;
        width: 38px;
        height: 38px;
        border-radius: var(--radius-md);
        border: 1px solid var(--border-subtle);
        background: var(--bg-card);
        color: var(--text-secondary);
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }
      .notif-btn:hover {
        color: var(--accent-primary);
        border-color: var(--accent-primary);
      }
      .notif-badge {
        position: absolute;
        top: -5px;
        right: -5px;
        min-width: 18px;
        height: 18px;
        padding-inline: 4px;
        border-radius: var(--radius-full);
        background: var(--danger);
        color: #fff;
        font-size: 0.65rem;
        font-weight: 700;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }
      .admin-toast {
        position: fixed;
        bottom: var(--space-4);
        right: var(--space-4);
        z-index: var(--z-toast);
        width: min(380px, calc(100vw - 2rem));
        display: flex;
        align-items: center;
        gap: var(--space-3);
        border-color: var(--accent-primary);
        box-shadow: var(--shadow-lg);
      }
      .toast-copy {
        flex: 1;
        display: flex;
        flex-direction: column;
        font-size: var(--text-xs);
      }
      .toast-copy span {
        color: var(--text-secondary);
      }
      .admin-content {
          padding: var(--space-4);
        }
      }
    `
  ]
})
export class AdminLayoutComponent implements OnInit, OnDestroy {
  readonly auth = inject(AuthService);
  private readonly adminData = inject(AdminDataService);
  private readonly router = inject(Router);
  readonly sidebarOpen = signal(false);
  readonly notifications = signal<AdminNotificationRecord[]>([]);
  readonly latestToast = signal<AdminNotificationRecord | null>(null);
  readonly unreadCount = computed(() => this.notifications().filter((n) => !n.read).length);

  private unsubNotifs: (() => void) | null = null;
  private unsubPresence: (() => void) | null = null;
  private initialLoaded = false;
  private initialPresenceLoaded = false;
  private knownIds = new Set<string>();
  private knownSessionIds = new Set<string>();

  readonly links: AdminNavLink[] = [
    { label: 'Overview', path: '/admin', icon: 'bar-chart', exact: true },
    { label: 'Notifications', path: '/admin/notifications', icon: 'bell' },
    { label: 'Live Visitors', path: '/admin/visitors', icon: 'activity' },
    { label: 'Analytics Reports', path: '/admin/analytics', icon: 'users' },
    { label: 'Projects', path: '/admin/projects', icon: 'folder' },
    { label: 'Experience', path: '/admin/experiences', icon: 'briefcase' },
    { label: 'Skills', path: '/admin/skills', icon: 'cpu' },
    { label: 'Messages', path: '/admin/messages', icon: 'message-square' },
    { label: 'Resume', path: '/admin/resume', icon: 'file-text' },
    { label: 'Settings', path: '/admin/settings', icon: 'settings' }
  ];

  ngOnInit(): void {
    this.unsubNotifs = this.adminData.subscribeAdminNotifications((items) => {
      this.notifications.set(items);
      if (!this.initialLoaded) {
        items.forEach((i) => this.knownIds.add(i.id));
        this.initialLoaded = true;
        return;
      }
      const newest = items.find((i) => !this.knownIds.has(i.id) && !i.read);
      items.forEach((i) => this.knownIds.add(i.id));
      if (newest) {
        this.triggerAdminToast(newest);
      }
    });

    // Also detect live visitor arrivals via RTDB presence for immediate alerts
    this.unsubPresence = this.adminData.subscribeLiveVisitors((visitors) => {
      if (!this.initialPresenceLoaded) {
        visitors.forEach((v) => this.knownSessionIds.add(v.sessionId));
        this.initialPresenceLoaded = true;
        return;
      }
      const newVisitor = visitors.find((v) => !this.knownSessionIds.has(v.sessionId));
      visitors.forEach((v) => this.knownSessionIds.add(v.sessionId));
      if (newVisitor && !this.latestToast()) {
        this.triggerAdminToast({
          id: `live_${newVisitor.sessionId}`,
          type: 'visitor_arrived',
          title: `Live visitor on ${newVisitor.currentPage}`,
          summary: `${newVisitor.deviceCategory} • ${newVisitor.browser} (${newVisitor.os}) • ${newVisitor.approximateLocation}`,
          anonymousVisitorId: newVisitor.anonymousVisitorId,
          sessionId: newVisitor.sessionId,
          pagePath: newVisitor.currentPage,
          read: false,
          createdAt: new Date().toISOString()
        });
      }
    });
  }

  ngOnDestroy(): void {
    this.unsubNotifs?.();
    this.unsubPresence?.();
  }

  private triggerAdminToast(notif: AdminNotificationRecord): void {
    this.latestToast.set(notif);
    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
      try {
        new Notification(notif.title, { body: notif.summary, icon: '/favicon.png' });
      } catch {
        // Ignore browsers requiring ServiceWorkerRegistration.showNotification
      }
    }
  }

  async onLogout(): Promise<void> {
    await this.auth.logout();
    void this.router.navigate(['/admin/login']);
  }
}
