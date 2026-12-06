import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { SKILL_CATEGORIES } from '../../core/data/initial-portfolio.data';
import { SkillCategory } from '../../core/models/portfolio.model';
import { PortfolioService } from '../../core/services/portfolio.service';
import { SeoService } from '../../core/services/seo.service';
import { IconComponent, IconName } from '../../shared/components/icon.component';

@Component({
  selector: 'app-skills',
  standalone: true,
  imports: [IconComponent],
  template: `
    <section class="section">
      <div class="container">
        <div class="section-header">
          <span class="section-eyebrow">Technical Capabilities</span>
          <h1 class="section-title">Skills &amp; Engineering Stack</h1>
          <p class="section-subtitle">
            Organized by engineering domain — focused on production SQL Server development, query optimization, .NET Core APIs, and Angular frontend integration.
          </p>
        </div>

        <div class="filter-bar" role="tablist" aria-label="Skill category filter">
          <button
            type="button"
            class="filter-pill"
            [class.active]="selectedCategory() === 'All'"
            (click)="selectedCategory.set('All')"
          >
            All Categories
          </button>
          @for (cat of categories; track cat) {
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

        <div class="grid-2 skill-groups">
          @for (group of visibleGroups(); track group.category) {
            <article class="card skill-group-card">
              <div class="group-head">
                <div class="group-icon">
                  <app-icon [name]="categoryIcon(group.category)" [size]="20" />
                </div>
                <div>
                  <h2>{{ group.category }}</h2>
                  <span class="mono count-label">{{ group.items.length }} technologies</span>
                </div>
              </div>

              <div class="skill-tags">
                @for (item of group.items; track item.id) {
                  <span class="skill-chip" [class.primary]="item.isPrimary">
                    @if (item.isPrimary) {
                      <span class="dot" title="Core production skill"></span>
                    }
                    {{ item.name }}
                  </span>
                }
              </div>
            </article>
          }
        </div>

        <p class="legend-note">
          <span class="dot"></span> Highlighted chips indicate core daily production skills. No arbitrary proficiency percentages are used.
        </p>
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
        transition: all var(--transition-fast);
      }
      .filter-pill:hover,
      .filter-pill.active {
        background: var(--accent-primary-soft);
        color: var(--accent-primary);
        border-color: var(--accent-primary);
      }
      .group-head {
        display: flex;
        align-items: center;
        gap: var(--space-3);
        margin-bottom: var(--space-4);
      }
      .group-icon {
        width: 40px;
        height: 40px;
        border-radius: var(--radius-md);
        background: var(--accent-primary-soft);
        color: var(--accent-primary);
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }
      .group-head h2 {
        margin: 0;
        font-size: var(--text-lg);
      }
      .count-label {
        font-size: var(--text-xs);
        color: var(--text-muted);
      }
      .skill-tags {
        display: flex;
        flex-wrap: wrap;
        gap: var(--space-2);
      }
      .skill-chip {
        display: inline-flex;
        align-items: center;
        gap: 0.4rem;
        padding: 0.4rem 0.8rem;
        border-radius: var(--radius-md);
        font-size: var(--text-sm);
        background: var(--bg-secondary);
        color: var(--text-secondary);
        border: 1px solid var(--border-subtle);
      }
      .skill-chip.primary {
        color: var(--text-primary);
        border-color: var(--border-strong);
        font-weight: 500;
      }
      .dot {
        display: inline-block;
        width: 7px;
        height: 7px;
        border-radius: 50%;
        background: var(--accent-primary);
      }
      .legend-note {
        margin-top: var(--space-6);
        display: flex;
        align-items: center;
        gap: var(--space-2);
        font-size: var(--text-xs);
        color: var(--text-muted);
      }
    `
  ]
})
export class SkillsComponent implements OnInit {
  readonly portfolio = inject(PortfolioService);
  private readonly seo = inject(SeoService);

  readonly categories = SKILL_CATEGORIES;
  readonly selectedCategory = signal<SkillCategory | 'All'>('All');

  readonly visibleGroups = computed(() => {
    const selected = this.selectedCategory();
    const all = this.portfolio.skills();
    return this.categories
      .filter((cat) => selected === 'All' || selected === cat)
      .map((category) => ({
        category,
        items: all.filter((s) => s.category === category)
      }))
      .filter((g) => g.items.length > 0);
  });

  ngOnInit(): void {
    this.seo.updatePageMeta({
      title: `Technical Skills | ${this.portfolio.settings().displayName}`,
      description:
        'Technical skills of Chennappan across Microsoft SQL Server 2019, T-SQL, Query Optimization, C#, ASP.NET Core Web API, Dapper, Entity Framework Core, and Angular.',
      path: '/skills'
    });
  }

  categoryIcon(category: SkillCategory): IconName {
    switch (category) {
      case 'Database Development':
        return 'database';
      case 'Performance Optimization':
        return 'zap';
      case 'Backend Development':
        return 'server';
      case 'Frontend Development':
        return 'code';
      case 'Database Design':
        return 'layers';
      case 'Development Tools':
        return 'cpu';
    }
  }
}
