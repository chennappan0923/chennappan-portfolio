import { DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { DocumentData, QueryDocumentSnapshot } from 'firebase/firestore';
import {
  AnalyticsDatePreset,
  DailyAnalyticsSummary,
  VisitorEventRecord
} from '../../core/models/analytics.model';
import { AdminDataService } from '../../core/services/admin-data.service';
import { SeoService } from '../../core/services/seo.service';
import { BarChartComponent, BarChartDatum } from '../../shared/components/charts/bar-chart.component';
import { DonutChartComponent, DistributionSegment } from '../../shared/components/charts/donut-chart.component';
import { LineChartComponent, LineChartPoint } from '../../shared/components/charts/line-chart.component';
import { IconComponent } from '../../shared/components/icon.component';

@Component({
  selector: 'app-admin-analytics',
  standalone: true,
  imports: [DatePipe, IconComponent, BarChartComponent, LineChartComponent, DonutChartComponent],
  template: `
    <div class="admin-page">
      <div class="page-head">
        <div>
          <h1>Analytics Reports</h1>
          <p>Server-aggregated daily summaries and paginated event logs (anonymous IDs only).</p>
        </div>
      </div>

      <div class="card filter-panel">
        <div class="preset-pills">
          @for (p of presets; track p.value) {
            <button
              type="button"
              class="pill"
              [class.active]="preset() === p.value"
              (click)="selectPreset(p.value)"
            >
              {{ p.label }}
            </button>
          }
        </div>
        @if (preset() === 'custom') {
          <div class="custom-dates">
            <input type="date" class="form-control" [value]="startDate()" (change)="startDate.set($any($event.target).value)" />
            <span>to</span>
            <input type="date" class="form-control" [value]="endDate()" (change)="endDate.set($any($event.target).value)" />
            <button type="button" class="btn btn-primary btn-sm" (click)="loadSummaries()">Apply</button>
          </div>
        }
      </div>

      <div class="grid-4">
        <div class="card kpi">
          <span>Total Visits</span>
          <strong class="mono">{{ metrics().totalVisits }}</strong>
        </div>
        <div class="card kpi">
          <span>Unique Visitors</span>
          <strong class="mono">{{ metrics().uniqueVisitors }}</strong>
        </div>
        <div class="card kpi">
          <span>Page Views</span>
          <strong class="mono">{{ metrics().pageViews }}</strong>
        </div>
        <div class="card kpi">
          <span>Avg. Engagement</span>
          <strong class="mono">{{ avgEngagementLabel() }}</strong>
        </div>
      </div>

      <div class="grid-2">
        <div class="card">
          <app-line-chart
            title="Daily Traffic Trend"
            primaryLabel="Unique Visitors"
            secondaryLabel="Page Views"
            [points]="trendPoints()"
          />
        </div>
        <div class="card">
          <app-donut-chart title="Browser Distribution" [segments]="browserSegments()" />
        </div>
      </div>

      <div class="grid-3">
        <div class="card">
          <app-bar-chart title="Most Visited Pages" [data]="toBars('pageCounts')" />
        </div>
        <div class="card">
          <app-bar-chart title="Popular Projects" [data]="toBars('projectViews')" />
        </div>
        <div class="card">
          <app-bar-chart title="Geographic Regions (Approx.)" [data]="toBars('countryCounts')" />
        </div>
      </div>

      <!-- Paginated Event Log -->
      <div class="card events-panel">
        <div class="events-head">
          <h2>Recent Event Stream (Paginated)</h2>
          <button type="button" class="btn btn-secondary btn-sm" (click)="loadEvents(true)">
            <app-icon name="refresh" [size]="15" /> Reload
          </button>
        </div>

        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Time</th>
                <th>Event</th>
                <th>Page</th>
                <th>Device / Browser</th>
                <th>Visitor ID</th>
                <th>UTM / Label</th>
              </tr>
            </thead>
            <tbody>
              @if (events().length === 0) {
                <tr>
                  <td colspan="6" style="text-align: center; color: var(--text-muted);">
                    No visitor events recorded yet.
                  </td>
                </tr>
              } @else {
                @for (ev of events(); track ev.id) {
                  <tr>
                    <td>{{ ev.createdAt | date: 'short' }}</td>
                    <td><span class="tag tag-accent mono">{{ ev.eventName }}</span></td>
                    <td class="mono">{{ ev.pagePath }}</td>
                    <td>{{ ev.deviceCategory }} / {{ ev.browser }}</td>
                    <td class="mono">{{ ev.anonymousVisitorId }}</td>
                    <td>{{ ev.label || ev.utmSource || '-' }}</td>
                  </tr>
                }
              }
            </tbody>
          </table>
        </div>

        @if (hasMoreEvents()) {
          <div class="load-more-wrap">
            <button type="button" class="btn btn-secondary btn-sm" (click)="loadEvents(false)">
              Load Next 25 Events
            </button>
          </div>
        }
      </div>
    </div>
  `,
  styles: [
    `
      .admin-page {
        display: flex;
        flex-direction: column;
        gap: var(--space-5);
      }
      .page-head h1 { margin: 0; font-size: var(--text-2xl); }
      .page-head p { margin: var(--space-1) 0 0; font-size: var(--text-sm); color: var(--text-secondary); }
      .filter-panel {
        display: flex;
        flex-direction: column;
        gap: var(--space-3);
        padding: var(--space-4);
      }
      .preset-pills {
        display: flex;
        flex-wrap: wrap;
        gap: var(--space-2);
      }
      .pill {
        padding: 0.4rem 0.85rem;
        border-radius: var(--radius-full);
        border: 1px solid var(--border-subtle);
        background: var(--bg-secondary);
        color: var(--text-secondary);
        font-size: var(--text-xs);
        font-weight: 600;
      }
      .pill.active {
        background: var(--accent-primary-soft);
        color: var(--accent-primary);
        border-color: var(--accent-primary);
      }
      .custom-dates {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: var(--space-2);
      }
      .custom-dates input { width: auto; }
      .kpi {
        display: flex;
        flex-direction: column;
        gap: var(--space-1);
      }
      .kpi span {
        font-size: var(--text-xs);
        color: var(--text-muted);
        text-transform: uppercase;
      }
      .kpi strong {
        font-size: var(--text-2xl);
      }
      .events-panel {
        display: flex;
        flex-direction: column;
        gap: var(--space-4);
      }
      .events-head {
        display: flex;
        justify-content: space-between;
        align-items: center;
      }
      .events-head h2 { margin: 0; font-size: var(--text-lg); }
      .load-more-wrap {
        display: flex;
        justify-content: center;
      }
    `
  ]
})
export class AdminAnalyticsComponent implements OnInit {
  private readonly adminData = inject(AdminDataService);
  private readonly seo = inject(SeoService);

  readonly preset = signal<AnalyticsDatePreset>('30d');
  readonly startDate = signal<string>('');
  readonly endDate = signal<string>('');
  readonly summaries = signal<DailyAnalyticsSummary[]>([]);
  readonly events = signal<VisitorEventRecord[]>([]);
  readonly hasMoreEvents = signal<boolean>(false);
  private lastCursor: QueryDocumentSnapshot<DocumentData> | null = null;

  readonly presets: { label: string; value: AnalyticsDatePreset }[] = [
    { label: 'Today', value: 'today' },
    { label: 'Yesterday', value: 'yesterday' },
    { label: 'Last 7 Days', value: '7d' },
    { label: 'Last 30 Days', value: '30d' },
    { label: 'Last 90 Days', value: '90d' },
    { label: 'Custom Range', value: 'custom' }
  ];

  readonly metrics = computed(() =>
    this.summaries().reduce(
      (acc, d) => ({
        totalVisits: acc.totalVisits + d.totalVisits,
        uniqueVisitors: acc.uniqueVisitors + d.uniqueVisitors,
        pageViews: acc.pageViews + d.pageViews,
        totalEngagementSeconds: acc.totalEngagementSeconds + d.totalEngagementSeconds,
        sessionCount: acc.sessionCount + d.sessionCount
      }),
      { totalVisits: 0, uniqueVisitors: 0, pageViews: 0, totalEngagementSeconds: 0, sessionCount: 0 }
    )
  );

  readonly avgEngagementLabel = computed(() => {
    const m = this.metrics();
    if (m.sessionCount === 0) return '0s';
    const avg = Math.round(m.totalEngagementSeconds / m.sessionCount);
    return avg >= 60 ? `${Math.floor(avg / 60)}m ${avg % 60}s` : `${avg}s`;
  });

  readonly trendPoints = computed<LineChartPoint[]>(() =>
    this.summaries().map((d) => ({
      label: d.date.slice(5),
      value: d.uniqueVisitors,
      secondaryValue: d.pageViews
    }))
  );

  readonly browserSegments = computed<DistributionSegment[]>(() =>
    this.mergeField('browserCounts').map(([label, value]) => ({ label, value }))
  );

  ngOnInit(): void {
    this.seo.updatePageMeta({ title: 'Analytics Reports | Admin', description: '', noIndex: true });
    this.selectPreset('30d');
    void this.loadEvents(true);
  }

  selectPreset(preset: AnalyticsDatePreset): void {
    this.preset.set(preset);
    if (preset === 'custom') return;

    const now = new Date();
    const end = new Date(now);
    const start = new Date(now);

    if (preset === 'yesterday') {
      start.setUTCDate(now.getUTCDate() - 1);
      end.setUTCDate(now.getUTCDate() - 1);
    } else if (preset === '7d') {
      start.setUTCDate(now.getUTCDate() - 6);
    } else if (preset === '30d') {
      start.setUTCDate(now.getUTCDate() - 29);
    } else if (preset === '90d') {
      start.setUTCDate(now.getUTCDate() - 89);
    }

    this.startDate.set(start.toISOString().slice(0, 10));
    this.endDate.set(end.toISOString().slice(0, 10));
    void this.loadSummaries();
  }

  async loadSummaries(): Promise<void> {
    if (!this.startDate() || !this.endDate()) return;
    try {
      const data = await this.adminData.getDailyAnalyticsRange(this.startDate(), this.endDate());
      this.summaries.set(data);
    } catch {
      this.summaries.set([]);
    }
  }

  async loadEvents(reset: boolean): Promise<void> {
    if (reset) {
      this.lastCursor = null;
    }
    try {
      const res = await this.adminData.getPaginatedVisitorEvents(25, this.lastCursor);
      this.lastCursor = res.lastDoc;
      this.hasMoreEvents.set(res.hasMore);
      this.events.set(reset ? res.items : [...this.events(), ...res.items]);
    } catch {
      if (reset) this.events.set([]);
    }
  }

  toBars(field: 'pageCounts' | 'projectViews' | 'countryCounts'): BarChartDatum[] {
    return this.mergeField(field)
      .slice(0, 8)
      .map(([label, value]) => ({ label, value }));
  }

  private mergeField(
    field: 'pageCounts' | 'projectViews' | 'countryCounts' | 'browserCounts'
  ): [string, number][] {
    const map: Record<string, number> = {};
    for (const day of this.summaries()) {
      for (const [k, v] of Object.entries(day[field] || {})) {
        map[k] = (map[k] ?? 0) + Number(v || 0);
      }
    }
    return Object.entries(map).sort((a, b) => b[1] - a[1]);
  }
}
