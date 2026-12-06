import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PortfolioService } from '../../core/services/portfolio.service';
import { SeoService } from '../../core/services/seo.service';
import { BarChartComponent, BarChartDatum } from '../../shared/components/charts/bar-chart.component';
import { IconComponent } from '../../shared/components/icon.component';

@Component({
  selector: 'app-projects',
  standalone: true,
  imports: [RouterLink, IconComponent, BarChartComponent],
  template: `
    <section class="section">
      <div class="container">
        <div class="section-header">
          <span class="section-eyebrow">Engineering Case Studies</span>
          <h1 class="section-title">Project Showcase</h1>
          <p class="section-subtitle">
            Detailed architecture, database design, performance engineering, and verified backend contributions.
          </p>
        </div>

        <div class="filter-bar">
          <button
            type="button"
            class="filter-pill"
            [class.active]="selectedCategory() === 'All'"
            (click)="selectedCategory.set('All')"
          >
            All Projects ({{ portfolio.projects().length }})
          </button>
          @for (cat of categories(); track cat) {
            <button
              type="button"
              class="filter-pill"
              [class.active]="selectedCategory() === cat"
              (click)="selectedCategory.set(cat)"
            >
              {{ cat }}
            </button>
          }
        </div>

        @if (filteredProjects().length === 0) {
          <div class="empty-state">
            <p>No published projects match this category.</p>
          </div>
        } @else {
          <div class="grid-2 projects-list">
            @for (project of filteredProjects(); track project.id) {
              <article class="card card-interactive proj-card">
                @if (project.thumbnailUrl) {
                  <img [src]="project.thumbnailUrl" [alt]="project.title" class="proj-thumb" />
                }
                <div class="proj-meta">
                  <span class="tag tag-accent">{{ project.category }}</span>
                  @if (project.featured) {
                    <span class="tag tag-secondary">Featured</span>
                  }
                </div>

                <h2>{{ project.title }}</h2>
                <p class="proj-desc">{{ project.shortDescription }}</p>

                @if (project.metricComparison) {
                  <div class="metric-box">
                    <app-bar-chart
                      [title]="project.metricComparison.label"
                      [data]="comparisonBars(project.metricComparison)"
                    />
                  </div>
                }

                <div class="tag-row">
                  @for (tech of project.technologies; track tech) {
                    <span class="tag">{{ tech }}</span>
                  }
                </div>

                <div class="proj-footer">
                  <a [routerLink]="['/projects', project.slug]" class="btn btn-primary btn-sm">
                    <span>View Case Study</span>
                    <app-icon name="arrow-right" [size]="15" />
                  </a>
                </div>
              </article>
            }
          </div>
        }
      </div>
    </section>
  `,
  styles: [
    `
      .filter-bar {
        display: flex;
        flex-wrap: wrap;
        gap: var(--space-2);
        margin-bottom: var(--space-8);
      }
      .filter-pill {
        padding: 0.45rem 0.9rem;
        border-radius: var(--radius-full);
        border: 1px solid var(--border-subtle);
        background: var(--bg-card);
        color: var(--text-secondary);
        font-size: var(--text-xs);
        font-weight: 600;
      }
      .filter-pill.active,
      .filter-pill:hover {
        background: var(--accent-primary-soft);
        color: var(--accent-primary);
        border-color: var(--accent-primary);
      }
      .proj-card {
        display: flex;
        flex-direction: column;
        gap: var(--space-3);
      }
      .proj-thumb {
        width: 100%;
        height: 190px;
        object-fit: cover;
        border-radius: var(--radius-md);
        border: 1px solid var(--border-subtle);
      }
      .proj-meta {
        display: flex;
        flex-wrap: wrap;
        gap: var(--space-2);
      }
      .proj-card h2 {
        margin: 0;
        font-size: var(--text-xl);
      }
      .proj-desc {
        margin: 0;
        color: var(--text-secondary);
        font-size: var(--text-sm);
        flex: 1;
      }
      .metric-box {
        padding: var(--space-3);
        border-radius: var(--radius-md);
        background: var(--bg-secondary);
        border: 1px solid var(--border-subtle);
      }
      .tag-row {
        display: flex;
        flex-wrap: wrap;
        gap: 0.4rem;
      }
      .proj-footer {
        padding-top: var(--space-2);
      }
    `
  ]
})
export class ProjectsComponent implements OnInit {
  readonly portfolio = inject(PortfolioService);
  private readonly seo = inject(SeoService);

  readonly selectedCategory = signal<string>('All');
  readonly categories = computed(() =>
    Array.from(new Set(this.portfolio.projects().map((p) => p.category)))
  );
  readonly filteredProjects = computed(() => {
    const cat = this.selectedCategory();
    const list = this.portfolio.projects();
    return cat === 'All' ? list : list.filter((p) => p.category === cat);
  });

  ngOnInit(): void {
    this.seo.updatePageMeta({
      title: `Projects | ${this.portfolio.settings().displayName} — SQL Server & .NET`,
      description:
        'Case studies in Multi-Branch Retail POS/ERP, SQL Server Query Performance Optimization (90s to 10s), Mutual TLS Fiscalization, and Backend Web Development.',
      path: '/projects'
    });
  }

  comparisonBars(cmp: NonNullable<ReturnType<typeof this.filteredProjects>[number]['metricComparison']>): BarChartDatum[] {
    return [
      { label: cmp.beforeLabel, value: cmp.beforeValue, displayValue: `${cmp.beforeValue}${cmp.unit}` },
      { label: cmp.afterLabel, value: cmp.afterValue, displayValue: `${cmp.afterValue}${cmp.unit}`, highlight: true }
    ];
  }
}
