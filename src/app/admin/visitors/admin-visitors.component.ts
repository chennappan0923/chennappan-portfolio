import { DatePipe } from '@angular/common';
import { Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { LiveVisitorPresence } from '../../core/models/analytics.model';
import { AdminDataService } from '../../core/services/admin-data.service';
import { SeoService } from '../../core/services/seo.service';
import { IconComponent } from '../../shared/components/icon.component';

@Component({
  selector: 'app-admin-visitors',
  standalone: true,
  imports: [DatePipe, IconComponent],
  template: `
    <div class="admin-page">
      <div class="page-head">
        <div>
          <h1>Live Visitor Activity <span class="est-badge mono">ESTIMATE</span></h1>
          <p>
            Approximate real-time active sessions tracked via Firebase Realtime Database heartbeats (stale sessions &gt;3m excluded; no PII stored).
          </p>
        </div>
        <div class="live-counter card">
          <span class="pulse"></span>
          <strong class="mono">{{ visitors().length }}</strong>
          <span>Active Now</span>
        </div>
      </div>

      <div class="filters card">
        <input
          type="search"
          class="form-control"
          placeholder="Filter by page path, anonymous ID, or region..."
          [value]="searchTerm()"
          (input)="searchTerm.set($any($event.target).value)"
        />
        <select class="form-control" [value]="deviceFilter()" (change)="deviceFilter.set($any($event.target).value)">
          <option value="all">All Devices</option>
          <option value="desktop">Desktop</option>
          <option value="tablet">Tablet</option>
          <option value="mobile">Mobile</option>
        </select>
        <select class="form-control" [value]="sortBy()" (change)="sortBy.set($any($event.target).value)">
          <option value="lastActivity">Sort: Latest Activity</option>
          <option value="sessionStart">Sort: Session Start</option>
          <option value="page">Sort: Current Page</option>
        </select>
      </div>

      @if (filteredVisitors().length === 0) {
        <div class="empty-state">
          <app-icon name="activity" [size]="24" />
          <p>No active visitors currently match this filter.</p>
        </div>
      } @else {
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Anonymous Visitor ID</th>
                <th>Current Page</th>
                <th>Device</th>
                <th>Browser / OS</th>
                <th>Approx. Region</th>
                <th>Session Start</th>
                <th>Last Activity</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              @for (v of filteredVisitors(); track v.sessionId) {
                <tr>
                  <td class="mono">{{ v.anonymousVisitorId }}</td>
                  <td class="mono">{{ v.currentPage }}</td>
                  <td>{{ v.deviceCategory }}</td>
                  <td>{{ v.browser }} / {{ v.os }}</td>
                  <td>{{ v.approximateLocation }}</td>
                  <td>{{ v.sessionStartMs | date: 'shortTime' }}</td>
                  <td>{{ v.lastActivityMs | date: 'mediumTime' }}</td>
                  <td>
                    <span class="status-pill">{{ isRecent(v.lastActivityMs) ? 'Active' : 'Idle' }}</span>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </div>
  `,
  styles: [
    `
      .admin-page {
        display: flex;
        flex-direction: column;
        gap: var(--space-5);
      }
      .page-head {
        display: flex;
        justify-content: space-between;
        align-items: center;
        flex-wrap: wrap;
        gap: var(--space-4);
      }
      .page-head h1 {
        margin: 0;
        font-size: var(--text-2xl);
        display: flex;
        align-items: center;
        gap: var(--space-2);
        flex-wrap: wrap;
      }
      .page-head p {
        margin: var(--space-1) 0 0;
        font-size: var(--text-sm);
        color: var(--text-secondary);
      }
      .est-badge {
        font-size: 0.7rem;
        padding: 0.2rem 0.55rem;
        border-radius: var(--radius-full);
        background: var(--info-soft);
        color: var(--info);
      }
      .live-counter {
        display: flex;
        align-items: center;
        gap: var(--space-3);
        padding: var(--space-3) var(--space-5);
      }
      .live-counter strong {
        font-size: var(--text-2xl);
        color: var(--success);
      }
      .live-counter span:last-child {
        font-size: var(--text-xs);
        color: var(--text-secondary);
      }
      .pulse {
        width: 10px;
        height: 10px;
        border-radius: 50%;
        background: var(--success);
      }
      .filters {
        display: grid;
        grid-template-columns: 2fr 1fr 1fr;
        gap: var(--space-3);
        padding: var(--space-4);
      }
      .status-pill {
        padding: 0.2rem 0.6rem;
        border-radius: var(--radius-full);
        background: var(--success-soft);
        color: var(--success);
        font-size: var(--text-xs);
        font-weight: 600;
      }
      @media (max-width: 768px) {
        .filters {
          grid-template-columns: 1fr;
        }
      }
    `
  ]
})
export class AdminVisitorsComponent implements OnInit, OnDestroy {
  private readonly adminData = inject(AdminDataService);
  private readonly seo = inject(SeoService);

  readonly visitors = signal<LiveVisitorPresence[]>([]);
  readonly searchTerm = signal<string>('');
  readonly deviceFilter = signal<string>('all');
  readonly sortBy = signal<'lastActivity' | 'sessionStart' | 'page'>('lastActivity');

  private unsub: (() => void) | null = null;

  readonly filteredVisitors = computed(() => {
    const q = this.searchTerm().trim().toLowerCase();
    const dev = this.deviceFilter();
    const sort = this.sortBy();

    return this.visitors()
      .filter((v) => dev === 'all' || v.deviceCategory === dev)
      .filter(
        (v) =>
          !q ||
          (v.anonymousVisitorId ?? '').toLowerCase().includes(q) ||
          (v.currentPage ?? '').toLowerCase().includes(q) ||
          (v.approximateLocation ?? '').toLowerCase().includes(q)
      )
      .sort((a, b) => {
        if (sort === 'sessionStart') return b.sessionStartMs - a.sessionStartMs;
        if (sort === 'page') return a.currentPage.localeCompare(b.currentPage);
        return b.lastActivityMs - a.lastActivityMs;
      });
  });

  ngOnInit(): void {
    this.seo.updatePageMeta({ title: 'Live Visitors | Admin', description: '', noIndex: true });
    this.unsub = this.adminData.subscribeLiveVisitors((list) => this.visitors.set(list));
  }

  ngOnDestroy(): void {
    this.unsub?.();
  }

  isRecent(lastActivityMs: number): boolean {
    return Date.now() - Number(lastActivityMs || 0) < 60_000;
  }
}
