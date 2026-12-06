import { Component, OnInit, inject } from '@angular/core';
import { PortfolioService } from '../../core/services/portfolio.service';
import { SeoService } from '../../core/services/seo.service';
import { IconComponent } from '../../shared/components/icon.component';

@Component({
  selector: 'app-education',
  standalone: true,
  imports: [IconComponent],
  template: `
    <section class="section">
      <div class="container">
        <div class="section-header">
          <span class="section-eyebrow">Academic Background</span>
          <h1 class="section-title">Education</h1>
          <p class="section-subtitle">
            Formal engineering degree and analytical foundation.
          </p>
        </div>

        <div class="edu-stack">
          @for (edu of portfolio.education(); track edu.id) {
            <article class="card edu-card">
              <div class="edu-icon">
                <app-icon name="graduation-cap" [size]="28" />
              </div>
              <div class="edu-body">
                <div class="edu-top">
                  <div>
                    <h2>{{ edu.degree }} &ndash; {{ edu.fieldOfStudy }}</h2>
                    <p class="institution">{{ edu.institution }}</p>
                    <p class="location"><app-icon name="map-pin" [size]="14" /> {{ edu.location }}</p>
                  </div>
                  <div class="score-badge">
                    <span class="score-label mono">{{ edu.scoreLabel }}</span>
                    <strong class="score-value mono">{{ edu.scoreValue }}</strong>
                  </div>
                </div>

                @if (edu.highlights.length > 0) {
                  <ul class="edu-highlights">
                    @for (item of edu.highlights; track item) {
                      <li><app-icon name="check" [size]="15" /><span>{{ item }}</span></li>
                    }
                  </ul>
                }
              </div>
            </article>
          }
        </div>
      </div>
    </section>
  `,
  styles: [
    `
      .edu-stack {
        display: flex;
        flex-direction: column;
        gap: var(--space-6);
      }
      .edu-card {
        display: flex;
        gap: var(--space-6);
        align-items: flex-start;
      }
      .edu-icon {
        width: 56px;
        height: 56px;
        border-radius: var(--radius-lg);
        background: var(--accent-primary-soft);
        color: var(--accent-primary);
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }
      .edu-body {
        flex: 1;
      }
      .edu-top {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        flex-wrap: wrap;
        gap: var(--space-4);
      }
      .edu-top h2 {
        margin: 0;
        font-size: var(--text-xl);
      }
      .institution {
        margin: var(--space-1) 0;
        font-weight: 600;
        color: var(--text-primary);
      }
      .location {
        margin: 0;
        display: inline-flex;
        align-items: center;
        gap: 0.35rem;
        font-size: var(--text-sm);
        color: var(--text-secondary);
      }
      .score-badge {
        padding: 0.6rem 1rem;
        border-radius: var(--radius-md);
        background: var(--bg-secondary);
        border: 1px solid var(--border-strong);
        text-align: center;
      }
      .score-label {
        display: block;
        font-size: 0.7rem;
        color: var(--text-muted);
      }
      .score-value {
        font-size: var(--text-xl);
        color: var(--accent-primary);
      }
      .edu-highlights {
        list-style: none;
        margin: var(--space-5) 0 0;
        padding: var(--space-4) 0 0;
        border-top: 1px solid var(--border-subtle);
        display: flex;
        flex-direction: column;
        gap: var(--space-2);
      }
      .edu-highlights li {
        display: flex;
        align-items: flex-start;
        gap: var(--space-2);
        font-size: var(--text-sm);
        color: var(--text-secondary);
      }
      .edu-highlights li app-icon {
        color: var(--accent-primary);
        margin-top: 3px;
        flex-shrink: 0;
      }
      @media (max-width: 600px) {
        .edu-card {
          flex-direction: column;
        }
      }
    `
  ]
})
export class EducationComponent implements OnInit {
  readonly portfolio = inject(PortfolioService);
  private readonly seo = inject(SeoService);

  ngOnInit(): void {
    this.seo.updatePageMeta({
      title: `Education | ${this.portfolio.settings().displayName}`,
      description:
        'Bachelor of Engineering in Mechanical Engineering from National Engineering College, Kovilpatti (CGPA: 7.6).',
      path: '/education'
    });
  }
}
