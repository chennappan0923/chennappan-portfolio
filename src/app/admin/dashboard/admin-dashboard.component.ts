import { Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DailyAnalyticsSummary, LiveVisitorPresence } from '../../core/models/analytics.model';
import { AdminDataService } from '../../core/services/admin-data.service';
import { SeoService } from '../../core/services/seo.service';
import { BarChartComponent, BarChartDatum } from '../../shared/components/charts/bar-chart.component';
import { DonutChartComponent, DistributionSegment } from '../../shared/components/charts/donut-chart.component';
import { LineChartComponent, LineChartPoint } from '../../shared/components/charts/line-chart.component';
import { IconComponent } from '../../shared/components/icon.component';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [RouterLink, IconComponent, BarChartComponent, LineChartComponent, DonutChartComponent],
  template: `
    <div class="admin-page">
      <div class="page-head">
        <div>
          <h1>Admin Dashboard Overview</h1>
          <p>Aggregated visitor telemetry, content metrics, and live active session estimates.</p>
        </div>
        <div class="head-actions">
          <select class="form-control range-select" [value]="daysRange()" (change)="onRangeChange($event)">
            <option value="7">Last 7 Days</option>
            <option value="30">Last 30 Days</option>
            <option value="90">Last 90 Days</option>
          </select>
          <button type="button" class="btn btn-secondary btn-sm" (click)="loadOverview()">
            <app-icon name="refresh" [size]="15" /> Refresh
          </button>
        </div>
      </div>

      @if (needsInitialSeed()) {
        <div class="alert alert-info seed-banner">
          <app-icon name="database" [size]="18" />
          <div class="seed-copy">
            <strong>Firestore collections are empty.</strong>
            <span>Seed Chennappan's verified resume profile, skills, experiences, projects, and education into Firestore now.</span>
          </div>
          <button type="button" class="btn btn-primary btn-sm" [disabled]="seeding()" (click)="onSeedDatabase()">
            {{ seeding() ? 'Seeding...' : 'Seed Verified Portfolio Data' }}
          </button>
        </div>
      }

      @if (seedMessage()) {
        <div class="alert alert-success">{{ seedMessage() }}</div>
      }

      <!-- KPI GRID -->
      <div class="grid-4 kpi-grid">
        <div class="card kpi-card">
          <span class="kpi-label">Active Visitors Now (Est.)</span>
          <strong class="kpi-value mono accent">{{ liveVisitors().length }}</strong>
          <a routerLink="/admin/visitors" class="kpi-link">View live sessions &rarr;</a>
        </div>
        <div class="card kpi-card">
          <span class="kpi-label">Unique Visitors ({{ daysRange() }}d)</span>
          <strong class="kpi-value mono">{{ totals().uniqueVisitors }}</strong>
          <span class="kpi-sub">Total visits: {{ totals().totalVisits }}</span>
        </div>
        <div class="card kpi-card">
          <span class="kpi-label">Page Views ({{ daysRange() }}d)</span>
          <strong class="kpi-value mono">{{ totals().pageViews }}</strong>
          <span class="kpi-sub">Returning: {{ returningRate() }}%</span>
        </div>
        <div class="card kpi-card">
          <span class="kpi-label">Resume Downloads / Enquiries</span>
          <strong class="kpi-value mono">{{ totals().resumeDownloads }} / {{ totals().contactEnquiries }}</strong>
          <a routerLink="/admin/messages" class="kpi-link">Open inbox ({{ newMessagesCount() }} new) &rarr;</a>
        </div>
      </div>

      <!-- CHARTS -->
      <div class="grid-2 charts-row">
        <div class="card">
          <app-line-chart
            title="Daily Visitors & Page Views"
            primaryLabel="Unique Visitors"
            secondaryLabel="Page Views"
            [points]="trafficLinePoints()"
          />
        </div>
        <div class="card">
          <app-donut-chart
            title="Device Distribution"
            [segments]="deviceSegments()"
          />
        </div>
      </div>

      <div class="grid-3 charts-row">
        <div class="card">
          <app-bar-chart title="Top Visited Pages" [data]="topPagesBars()" />
        </div>
        <div class="card">
          <app-bar-chart title="Project Engagement" [data]="topProjectsBars()" />
        </div>
        <div class="card">
          <app-bar-chart title="Traffic Sources" [data]="sourceBars()" />
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      .admin-page {
        display: flex;
        flex-direction: column;
        gap: var(--space-6);
      }
      .page-head {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        flex-wrap: wrap;
        gap: var(--space-4);
      }
      .page-head h1 {
        margin: 0;
        font-size: var(--text-2xl);
      }
      .page-head p {
        margin: var(--space-1) 0 0;
        font-size: var(--text-sm);
        color: var(--text-secondary);
      }
      .head-actions {
        display: flex;
        align-items: center;
        gap: var(--space-2);
      }
      .range-select {
        width: auto;
        min-width: 140px;
      }
      .seed-banner {
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
      }
      .seed-copy {
        flex: 1;
        display: flex;
        flex-direction: column;
        gap: 0.15rem;
      }
      .kpi-card {
        display: flex;
        flex-direction: column;
        gap: var(--space-2);
      }
      .kpi-label {
        font-size: var(--text-xs);
        color: var(--text-muted);
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.04em;
      }
      .kpi-value {
        font-size: var(--text-3xl);
        font-weight: 700;
      }
      .kpi-value.accent {
        color: var(--success);
      }
      .kpi-sub,
      .kpi-link {
        font-size: var(--text-xs);
        color: var(--text-secondary);
      }
    `
  ]
})
export class AdminDashboardComponent implements OnInit, OnDestroy {
  private readonly adminData = inject(AdminDataService);
  private readonly seo = inject(SeoService);

  readonly daysRange = signal<number>(30);
  readonly summaries = signal<DailyAnalyticsSummary[]>([]);
  readonly liveVisitors = signal<LiveVisitorPresence[]>([]);
  readonly newMessagesCount = signal<number>(0);
  readonly needsInitialSeed = signal<boolean>(false);
  readonly seeding = signal<boolean>(false);
  readonly seedMessage = signal<string | null>(null);

  private unsubPresence: (() => void) | null = null;

  readonly totals = computed(() => {
    return this.summaries().reduce(
      (acc, s) => ({
        pageViews: acc.pageViews + s.pageViews,
        totalVisits: acc.totalVisits + s.totalVisits,
        uniqueVisitors: acc.uniqueVisitors + s.uniqueVisitors,
        returningVisitors: acc.returningVisitors + s.returningVisitors,
        resumeDownloads: acc.resumeDownloads + s.resumeDownloads,
        contactEnquiries: acc.contactEnquiries + s.contactEnquiries
      }),
      {
        pageViews: 0,
        totalVisits: 0,
        uniqueVisitors: 0,
        returningVisitors: 0,
        resumeDownloads: 0,
        contactEnquiries: 0
      }
    );
  });

  readonly returningRate = computed(() => {
    const t = this.totals();
    if (t.totalVisits === 0) return 0;
    return Math.round((t.returningVisitors / t.totalVisits) * 100);
  });

  readonly trafficLinePoints = computed<LineChartPoint[]>(() =>
    this.summaries().map((s) => ({
      label: s.date.slice(5),
      value: s.uniqueVisitors,
      secondaryValue: s.pageViews
    }))
  );

  readonly deviceSegments = computed<DistributionSegment[]>(() =>
    this.aggregateMap('deviceCounts').map(([label, value]) => ({ label, value }))
  );

  readonly topPagesBars = computed<BarChartDatum[]>(() =>
    this.aggregateMap('pageCounts')
      .slice(0, 6)
      .map(([label, value]) => ({ label, value }))
  );

  readonly topProjectsBars = computed<BarChartDatum[]>(() =>
    this.aggregateMap('projectViews')
      .slice(0, 6)
      .map(([label, value]) => ({ label, value }))
  );

  readonly sourceBars = computed<BarChartDatum[]>(() =>
    this.aggregateMap('sourceCounts')
      .slice(0, 6)
      .map(([label, value]) => ({ label, value }))
  );

  ngOnInit(): void {
    this.seo.updatePageMeta({
      title: 'Admin Overview | Portfolio Console',
      description: 'Private analytics and content overview.',
      noIndex: true
    });
    this.unsubPresence = this.adminData.subscribeLiveVisitors((list) => {
      this.liveVisitors.set(list);
    });
    void this.loadOverview();
  }

  ngOnDestroy(): void {
    this.unsubPresence?.();
  }

  onRangeChange(event: Event): void {
    const val = Number((event.target as HTMLSelectElement).value) || 30;
    this.daysRange.set(val);
    void this.loadOverview();
  }

  async loadOverview(): Promise<void> {
    const end = new Date();
    const start = new Date();
    start.setUTCDate(end.getUTCDate() - (this.daysRange() - 1));

    const startStr = start.toISOString().slice(0, 10);
    const endStr = end.toISOString().slice(0, 10);

    const [dailyRes, projectsRes, newMsgsRes] = await Promise.allSettled([
      this.adminData.getDailyAnalyticsRange(startStr, endStr),
      this.adminData.listAllProjects(),
      this.adminData.listContactMessages('new')
    ]);

    if (dailyRes.status === 'fulfilled') {
      this.summaries.set(dailyRes.value);
    }
    if (projectsRes.status === 'fulfilled') {
      this.needsInitialSeed.set(projectsRes.value.length === 0);
    }
    if (newMsgsRes.status === 'fulfilled') {
      this.newMessagesCount.set(newMsgsRes.value.length);
    }
  }

  async onSeedDatabase(): Promise<void> {
    this.seeding.set(true);
    try {
      await this.adminData.seedInitialPortfolioData();
      this.needsInitialSeed.set(false);
      this.seedMessage.set('Verified portfolio data seeded into Firestore successfully.');
    } finally {
      this.seeding.set(false);
    }
  }

  private aggregateMap(
    key: 'deviceCounts' | 'pageCounts' | 'projectViews' | 'sourceCounts'
  ): [string, number][] {
    const merged: Record<string, number> = {};
    for (const day of this.summaries()) {
      const map = day[key] || {};
      for (const [k, v] of Object.entries(map)) {
        merged[k] = (merged[k] ?? 0) + Number(v || 0);
      }
    }
    return Object.entries(merged).sort((a, b) => b[1] - a[1]);
  }
}
