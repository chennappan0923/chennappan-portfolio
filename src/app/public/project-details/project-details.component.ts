import { Component, OnInit, computed, effect, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AnalyticsService } from '../../core/services/analytics.service';
import { PortfolioService } from '../../core/services/portfolio.service';
import { SeoService } from '../../core/services/seo.service';
import { BarChartComponent, BarChartDatum } from '../../shared/components/charts/bar-chart.component';
import { IconComponent } from '../../shared/components/icon.component';

@Component({
  selector: 'app-project-details',
  standalone: true,
  imports: [RouterLink, IconComponent, BarChartComponent],
  template: `
    <section class="section">
      <div class="container">
        <a routerLink="/projects" class="back-link">
          <app-icon name="arrow-left" [size]="16" />
          <span>Back to All Projects</span>
        </a>

        @if (!project() && portfolio.loading()) {
          <div class="card" style="padding: 3rem; text-align: center;">
            <p>Loading project details...</p>
          </div>
        } @else if (!project()) {
          <div class="empty-state" style="margin-top: 2rem;">
            <h1>Project Not Found</h1>
            <p>The requested project case study does not exist or has been unpublished.</p>
            <a routerLink="/projects" class="btn btn-primary btn-sm">Browse Projects</a>
          </div>
        } @else {
          @let p = project()!;
          <header class="detail-header">
            <span class="tag tag-accent">{{ p.category }}</span>
            <h1>{{ p.title }}</h1>
            <p class="lead">{{ p.overview }}</p>
            <div class="tech-row">
              @for (tech of p.technologies; track tech) {
                <span class="tag">{{ tech }}</span>
              }
            </div>
          </header>

          @if (p.metricComparison) {
            <div class="card highlight-chart">
              <app-bar-chart
                [title]="p.metricComparison.label"
                [data]="comparisonBars(p.metricComparison)"
              />
              <p class="chart-note">{{ p.metricComparison.improvementNote }}</p>
            </div>
          }

          <div class="detail-grid">
            <article class="card">
              <h2>Business Problem</h2>
              <p>{{ p.businessProblem }}</p>
            </article>

            <article class="card">
              <h2>Project Objectives</h2>
              <ul class="bullet-list">
                @for (obj of p.objectives; track obj) {
                  <li><app-icon name="check" [size]="15" /><span>{{ obj }}</span></li>
                }
              </ul>
            </article>

            <article class="card full-span">
              <h2>Business Functionality &amp; Modules</h2>
              <ul class="two-col-list">
                @for (fn of p.businessFunctionality; track fn) {
                  <li><app-icon name="layers" [size]="15" /><span>{{ fn }}</span></li>
                }
              </ul>
            </article>

            <article class="card">
              <h2>My Individual Responsibilities</h2>
              <ul class="bullet-list">
                @for (resp of p.responsibilities; track resp) {
                  <li><app-icon name="check" [size]="15" /><span>{{ resp }}</span></li>
                }
              </ul>
            </article>

            <article class="card">
              <h2>Technical Implementation</h2>
              <ul class="bullet-list">
                @for (td of p.technicalDetails; track td) {
                  <li><app-icon name="code" [size]="15" /><span>{{ td }}</span></li>
                }
              </ul>
            </article>

            <article class="card full-span">
              <h2>Database Design &amp; Integration</h2>
              <ul class="bullet-list">
                @for (db of p.databaseDesignAndIntegration; track db) {
                  <li><app-icon name="database" [size]="15" /><span>{{ db }}</span></li>
                }
              </ul>
            </article>

            <article class="card">
              <h2>Engineering Challenges</h2>
              <ul class="bullet-list">
                @for (ch of p.challenges; track ch) {
                  <li><app-icon name="alert-circle" [size]="15" /><span>{{ ch }}</span></li>
                }
              </ul>
            </article>

            <article class="card">
              <h2>Solutions Implemented</h2>
              <ul class="bullet-list">
                @for (sol of p.solutions; track sol) {
                  <li><app-icon name="zap" [size]="15" /><span>{{ sol }}</span></li>
                }
              </ul>
            </article>

            <article class="card full-span">
              <h2>Verified Outcomes &amp; Business Impact</h2>
              <ul class="bullet-list">
                @for (out of p.outcomes; track out) {
                  <li><app-icon name="check" [size]="15" /><span>{{ out }}</span></li>
                }
              </ul>
              <p class="impact-summary"><strong>Business Impact:</strong> {{ p.businessImpact }}</p>
            </article>
          </div>

          <div class="alert alert-info confidentiality-box">
            <app-icon name="shield" [size]="18" />
            <div>
              <strong>Confidentiality Notice:</strong> {{ p.confidentialityNotice }}
            </div>
          </div>
        }
      </div>
    </section>
  `,
  styles: [
    `
      .back-link {
        display: inline-flex;
        align-items: center;
        gap: 0.4rem;
        font-size: var(--text-sm);
        color: var(--text-secondary);
        margin-bottom: var(--space-6);
      }
      .back-link:hover {
        color: var(--accent-primary);
      }
      .detail-header {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: var(--space-3);
        margin-bottom: var(--space-8);
      }
      .detail-header h1 {
        margin: 0;
        font-size: clamp(1.85rem, 3.5vw, 2.6rem);
        line-height: 1.15;
      }
      .lead {
        margin: 0;
        font-size: var(--text-lg);
        color: var(--text-secondary);
        max-width: 820px;
      }
      .tech-row {
        display: flex;
        flex-wrap: wrap;
        gap: 0.45rem;
      }
      .highlight-chart {
        margin-bottom: var(--space-8);
      }
      .chart-note {
        margin: var(--space-3) 0 0;
        font-size: var(--text-xs);
        color: var(--text-muted);
      }
      .detail-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: var(--space-6);
      }
      .full-span {
        grid-column: 1 / -1;
      }
      .detail-grid h2 {
        margin: 0 0 var(--space-3);
        font-size: var(--text-lg);
      }
      .detail-grid p {
        margin: 0;
        color: var(--text-secondary);
        font-size: var(--text-sm);
      }
      .bullet-list,
      .two-col-list {
        list-style: none;
        margin: 0;
        padding: 0;
        display: flex;
        flex-direction: column;
        gap: var(--space-2);
      }
      .two-col-list {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: var(--space-3);
      }
      .bullet-list li,
      .two-col-list li {
        display: flex;
        align-items: flex-start;
        gap: var(--space-2);
        font-size: var(--text-sm);
        color: var(--text-secondary);
      }
      .bullet-list li app-icon,
      .two-col-list li app-icon {
        color: var(--accent-primary);
        margin-top: 3px;
        flex-shrink: 0;
      }
      .impact-summary {
        margin-top: var(--space-4) !important;
        padding-top: var(--space-3);
        border-top: 1px solid var(--border-subtle);
        color: var(--text-primary) !important;
      }
      .confidentiality-box {
        margin-top: var(--space-8);
      }
      @media (max-width: 768px) {
        .detail-grid,
        .two-col-list {
          grid-template-columns: 1fr;
        }
      }
    `
  ]
})
export class ProjectDetailsComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  readonly portfolio = inject(PortfolioService);
  private readonly analytics = inject(AnalyticsService);
  private readonly seo = inject(SeoService);

  private readonly slug = signal<string>('');
  readonly project = computed(() => this.portfolio.getProjectBySlug(this.slug()));
  private trackedSlug = '';

  constructor() {
    effect(() => {
      const proj = this.project();
      if (proj && proj.slug !== this.trackedSlug) {
        this.trackedSlug = proj.slug;
        this.seo.updatePageMeta({
          title: `${proj.title} | ${this.portfolio.settings().displayName}`,
          description: proj.shortDescription,
          path: `/projects/${proj.slug}`
        });
        void this.analytics.trackEvent('project_view', {
          pagePath: `/projects/${proj.slug}`,
          projectSlug: proj.slug,
          label: proj.title
        });
      }
    });
  }

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      this.slug.set(params.get('slug') ?? '');
    });
  }

  comparisonBars(cmp: NonNullable<ReturnType<typeof this.project>>['metricComparison']): BarChartDatum[] {
    if (!cmp) return [];
    return [
      { label: cmp.beforeLabel, value: cmp.beforeValue, displayValue: `${cmp.beforeValue} ${cmp.unit}` },
      { label: cmp.afterLabel, value: cmp.afterValue, displayValue: `${cmp.afterValue} ${cmp.unit}`, highlight: true }
    ];
  }
}
