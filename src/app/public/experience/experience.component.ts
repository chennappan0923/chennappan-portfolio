import { Component, OnInit, inject } from '@angular/core';
import { PortfolioService } from '../../core/services/portfolio.service';
import { SeoService } from '../../core/services/seo.service';
import { IconComponent } from '../../shared/components/icon.component';

@Component({
  selector: 'app-experience',
  standalone: true,
  imports: [IconComponent],
  template: `
    <section class="section">
      <div class="container">
        <div class="section-header">
          <span class="section-eyebrow">Career Timeline</span>
          <h1 class="section-title">Professional Experience</h1>
          <p class="section-subtitle">
            Hands-on engineering contributions across enterprise multi-branch Retail POS/ERP systems and backend web applications.
          </p>
        </div>

        <div class="timeline">
          @for (exp of portfolio.experiences(); track exp.id) {
            <article class="timeline-item">
              <div class="timeline-marker" aria-hidden="true"></div>
              <div class="card timeline-card">
                <div class="exp-header">
                  <div>
                    <span class="mono period-badge">{{ exp.period }}</span>
                    <h2>{{ exp.role }}</h2>
                    <p class="company-line">
                      <strong>{{ exp.company }}</strong>
                      <span>&bull;</span>
                      <span><app-icon name="map-pin" [size]="14" /> {{ exp.location }}</span>
                    </p>
                  </div>
                </div>

                <p class="company-desc">{{ exp.companyDescription }}</p>

                <div class="env-box">
                  <span class="env-label mono">Project Environment</span>
                  <p>{{ exp.projectEnvironment }}</p>
                </div>

                <h3>Key Technical Contributions</h3>
                <ul class="resp-list">
                  @for (resp of exp.responsibilities; track resp) {
                    <li>
                      <app-icon name="check" [size]="15" />
                      <span>{{ resp }}</span>
                    </li>
                  }
                </ul>

                <div class="tech-row">
                  @for (tech of exp.technologies; track tech) {
                    <span class="tag tag-accent">{{ tech }}</span>
                  }
                </div>
              </div>
            </article>
          }
        </div>
      </div>
    </section>
  `,
  styles: [
    `
      .timeline {
        position: relative;
        display: flex;
        flex-direction: column;
        gap: var(--space-8);
        padding-left: var(--space-8);
      }
      .timeline::before {
        content: '';
        position: absolute;
        left: 11px;
        top: 12px;
        bottom: 12px;
        width: 2px;
        background: var(--border-strong);
      }
      .timeline-item {
        position: relative;
      }
      .timeline-marker {
        position: absolute;
        left: calc(-1 * var(--space-8) + 4px);
        top: 24px;
        width: 16px;
        height: 16px;
        border-radius: 50%;
        background: var(--accent-primary);
        border: 3px solid var(--bg-primary);
        box-shadow: 0 0 0 2px var(--accent-primary-soft);
      }
      .timeline-card {
        display: flex;
        flex-direction: column;
        gap: var(--space-4);
      }
      .period-badge {
        display: inline-block;
        padding: 0.2rem 0.65rem;
        border-radius: var(--radius-full);
        background: var(--accent-primary-soft);
        color: var(--accent-primary);
        font-size: var(--text-xs);
        font-weight: 600;
        margin-bottom: var(--space-2);
      }
      .timeline-card h2 {
        margin: 0;
        font-size: var(--text-xl);
      }
      .company-line {
        margin: var(--space-1) 0 0;
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--space-2);
        color: var(--text-secondary);
        font-size: var(--text-sm);
      }
      .company-line span {
        display: inline-flex;
        align-items: center;
        gap: 0.3rem;
      }
      .company-desc {
        margin: 0;
        color: var(--text-secondary);
        font-size: var(--text-sm);
      }
      .env-box {
        padding: var(--space-3) var(--space-4);
        border-radius: var(--radius-md);
        background: var(--bg-secondary);
        border-left: 3px solid var(--accent-secondary);
      }
      .env-label {
        font-size: 0.7rem;
        text-transform: uppercase;
        letter-spacing: 0.06em;
        color: var(--accent-secondary);
        font-weight: 600;
      }
      .env-box p {
        margin: 0.25rem 0 0;
        font-size: var(--text-sm);
        font-weight: 500;
      }
      .timeline-card h3 {
        margin: var(--space-2) 0 0;
        font-size: var(--text-sm);
        text-transform: uppercase;
        letter-spacing: 0.05em;
        color: var(--text-muted);
      }
      .resp-list {
        list-style: none;
        margin: 0;
        padding: 0;
        display: flex;
        flex-direction: column;
        gap: var(--space-2);
      }
      .resp-list li {
        display: flex;
        align-items: flex-start;
        gap: var(--space-2);
        font-size: var(--text-sm);
        color: var(--text-secondary);
      }
      .resp-list li app-icon {
        color: var(--accent-primary);
        margin-top: 3px;
        flex-shrink: 0;
      }
      .tech-row {
        display: flex;
        flex-wrap: wrap;
        gap: 0.45rem;
        padding-top: var(--space-2);
      }
      @media (max-width: 600px) {
        .timeline {
          padding-left: var(--space-6);
        }
        .timeline-marker {
          left: calc(-1 * var(--space-6) + 4px);
        }
      }
    `
  ]
})
export class ExperienceComponent implements OnInit {
  readonly portfolio = inject(PortfolioService);
  private readonly seo = inject(SeoService);

  ngOnInit(): void {
    this.seo.updatePageMeta({
      title: `Experience | ${this.portfolio.settings().displayName}`,
      description:
        'Professional experience of Chennappan at Leiten Technologies Pvt. Ltd. (Software Developer / SQL Developer) and Travail Technologies Pvt. Ltd.',
      path: '/experience'
    });
  }
}
