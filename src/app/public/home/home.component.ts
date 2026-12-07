import { Component, OnInit, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SKILL_CATEGORIES } from '../../core/data/initial-portfolio.data';
import { AnalyticsService } from '../../core/services/analytics.service';
import { PortfolioService } from '../../core/services/portfolio.service';
import { ResumePreviewService } from '../../core/services/resume-preview.service';
import { SeoService } from '../../core/services/seo.service';
import { BarChartComponent, BarChartDatum } from '../../shared/components/charts/bar-chart.component';
import { IconComponent } from '../../shared/components/icon.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink, IconComponent, BarChartComponent],
  template: `
    <!-- HERO SECTION -->
    <section class="hero">
      <div class="hero-grid-bg" aria-hidden="true"></div>
      <div class="container hero-inner">
        <div class="hero-copy">
          @if (settings().availabilityActive) {
            <div class="availability-pill">
              <span class="pulse-dot"></span>
              <span>{{ settings().availabilityStatus }}</span>
            </div>
          }

          <h1 class="hero-name">{{ settings().displayName.toUpperCase() }}</h1>
          <p class="hero-role">{{ settings().headline }}</p>
          <blockquote class="hero-tagline">
            "{{ settings().tagline }}"
          </blockquote>
          <p class="hero-intro">{{ settings().shortIntro }}</p>

          <div class="hero-cta">
            <a routerLink="/projects" class="btn btn-primary btn-lg">
              <span>View Projects</span>
              <app-icon name="arrow-right" [size]="18" />
            </a>
            <button
              type="button"
              class="btn btn-secondary btn-lg"
              (click)="openResumePreview()"
            >
              <app-icon name="file-text" [size]="18" />
              <span>View &amp; Download Resume</span>
            </button>
            <a routerLink="/contact" class="btn btn-ghost btn-lg">
              <app-icon name="mail" [size]="18" />
              <span>Contact Me</span>
            </a>
          </div>

          <div class="hero-socials">
            <a
              [href]="settings().linkedinUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="social-link"
              (click)="track('linkedin_click', 'hero')"
            >
              <app-icon name="linkedin" [size]="16" />
              <span>LinkedIn</span>
            </a>
            <a
              [href]="settings().githubUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="social-link"
              (click)="track('github_click', 'hero')"
            >
              <app-icon name="github" [size]="16" />
              <span>GitHub</span>
            </a>
            <a
              [href]="portfolio.getMailtoHref()"
              class="social-link"
              (click)="track('email_click', 'hero')"
            >
              <app-icon name="mail" [size]="16" />
              <span>{{ settings().email }}</span>
            </a>
            @if (settings().showWhatsApp !== false) {
              <a
                [href]="portfolio.getWhatsAppHref()"
                target="_blank"
                rel="noopener noreferrer"
                class="social-link whatsapp-link"
                (click)="track('external_link_click', 'whatsapp_hero')"
              >
                <app-icon name="whatsapp" [size]="16" />
                <span>WhatsApp</span>
              </a>
            }
          </div>
        </div>

        <div class="hero-visual">
          <div class="profile-card card">
            <div class="photo-wrap">
              <img
                [src]="settings().profilePhotoUrl"
                [alt]="settings().displayName + ' — ' + settings().headline"
                width="240"
                height="240"
              />
            </div>

            <div class="sql-terminal" aria-label="SQL Server and .NET engineering summary">
              <div class="terminal-bar">
                <span class="mono">usp_Portfolio_Highlights.sql</span>
                <span class="mono status-ok">SQL 2019</span>
              </div>
              <pre class="mono"><code><span class="kw">SELECT</span> Focus, PrimaryStack
<span class="kw">FROM</span> dbo.EngineeringProfile
<span class="kw">WHERE</span> Location = <span class="str">'{{ settings().location }}'</span>;
-- .NET Core API + Dapper + EF Core
-- Query Tuning: ~90s -&gt; ~10s (88.9%)</code></pre>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- VERIFIED HIGHLIGHTS -->
    <section class="section highlights-section">
      <div class="container">
        <div class="section-header">
          <span class="section-eyebrow">Verified Metrics &amp; Scale</span>
          <h2 class="section-title">Production Engineering Impact</h2>
          <p class="section-subtitle">
            Verified numbers from production delivery, with individual contributions clearly distinguished from overall platform scale.
          </p>
        </div>

        <div class="grid-4">
          @for (item of portfolio.highlights(); track item.id) {
            <article class="card metric-card">
              <span class="metric-value mono">{{ item.value }}</span>
              <h3 class="metric-label">{{ item.label }}</h3>
              <p class="metric-note">{{ item.scopeNote }}</p>
            </article>
          }
        </div>
      </div>
    </section>

    <!-- FEATURED PROJECTS -->
    <section class="section">
      <div class="container">
        <div class="section-header-row">
          <div class="section-header" style="margin-bottom: 0;">
            <span class="section-eyebrow">Case Studies</span>
            <h2 class="section-title">Featured Engineering Projects</h2>
            <p class="section-subtitle">
              Enterprise Retail POS/ERP architecture, large-table SQL Server optimization, and mutual TLS API integration.
            </p>
          </div>
          <a routerLink="/projects" class="btn btn-secondary btn-sm">
            <span>All Projects</span>
            <app-icon name="arrow-right" [size]="15" />
          </a>
        </div>

        <div class="grid-3 projects-grid">
          @for (proj of featuredProjects(); track proj.id) {
            <article class="card card-interactive project-card">
              <div class="proj-top">
                <span class="tag tag-accent">{{ proj.category }}</span>
              </div>
              <h3>{{ proj.title }}</h3>
              <p>{{ proj.shortDescription }}</p>

              @if (proj.metricComparison) {
                <div class="mini-chart">
                  <app-bar-chart
                    [title]="proj.metricComparison.label"
                    [data]="getComparisonBars(proj.metricComparison)"
                  />
                </div>
              }

              <div class="tag-row">
                @for (tech of proj.technologies.slice(0, 5); track tech) {
                  <span class="tag">{{ tech }}</span>
                }
              </div>

              <a [routerLink]="['/projects', proj.slug]" class="project-link">
                <span>Read Architecture &amp; Details</span>
                <app-icon name="arrow-right" [size]="15" />
              </a>
            </article>
          }
        </div>
      </div>
    </section>

    <!-- TECHNICAL PILLARS -->
    <section class="section alt-bg">
      <div class="container">
        <div class="section-header-row">
          <div class="section-header" style="margin-bottom: 0;">
            <span class="section-eyebrow">Core Stack</span>
            <h2 class="section-title">Technical Capabilities</h2>
          </div>
          <a routerLink="/skills" class="btn btn-secondary btn-sm">
            <span>Full Skill Matrix</span>
            <app-icon name="arrow-right" [size]="15" />
          </a>
        </div>

        <div class="grid-3 skills-preview">
          @for (cat of previewCategories(); track cat.category) {
            <article class="card">
              <h3 class="cat-title">{{ cat.category }}</h3>
              <div class="tag-row">
                @for (skill of cat.items.slice(0, 6); track skill.id) {
                  <span class="tag" [class.tag-accent]="skill.isPrimary">{{ skill.name }}</span>
                }
              </div>
            </article>
          }
        </div>
      </div>
    </section>

    <!-- EXPERIENCE & CTA -->
    <section class="section">
      <div class="container cta-box card">
        <div class="cta-copy">
          <span class="section-eyebrow">Let's Connect</span>
          <h2>Looking for a SQL Server &amp; .NET Backend Developer?</h2>
          <p>
            Available for backend engineering, SQL Server performance tuning, and full-stack .NET + Angular roles.
          </p>
        </div>
        <div class="cta-actions">
          <a routerLink="/contact" class="btn btn-primary btn-lg">
            <app-icon name="mail" [size]="18" />
            <span>Send Enquiry</span>
          </a>
          <a routerLink="/experience" class="btn btn-secondary btn-lg">
            <span>View Experience</span>
          </a>
        </div>
      </div>
    </section>
  `,
  styles: [
    `
      .hero {
        position: relative;
        padding-block: clamp(3rem, 6vw, 5.5rem);
        overflow: hidden;
        border-bottom: 1px solid var(--border-subtle);
      }
      .hero-grid-bg {
        position: absolute;
        inset: 0;
        background-image: linear-gradient(to right, var(--grid-line) 1px, transparent 1px), linear-gradient(to bottom, var(--grid-line) 1px, transparent 1px);
        background-size: 42px 42px;
        mask-image: radial-gradient(ellipse at center, black 40%, transparent 80%);
        pointer-events: none;
      }
      .hero-inner {
        position: relative;
        display: grid;
        grid-template-columns: minmax(0, 1.3fr) minmax(0, 0.9fr);
        gap: var(--space-10);
        align-items: center;
      }
      .availability-pill {
        display: inline-flex;
        align-items: center;
        gap: var(--space-2);
        padding: 0.35rem 0.85rem;
        border-radius: var(--radius-full);
        background: var(--success-soft);
        color: var(--success);
        font-size: var(--text-xs);
        font-weight: 600;
        margin-bottom: var(--space-4);
      }
      .pulse-dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: var(--success);
      }
      .hero-name {
        margin: 0;
        font-size: var(--text-5xl);
        font-weight: 800;
        letter-spacing: -0.03em;
        line-height: 1.08;
      }
      .hero-role {
        margin: var(--space-2) 0 var(--space-4);
        font-size: clamp(1.15rem, 2vw, 1.45rem);
        font-weight: 600;
        color: var(--accent-primary);
      }
      .hero-tagline {
        margin: 0 0 var(--space-4);
        padding-left: var(--space-4);
        border-left: 3px solid var(--accent-primary);
        font-size: var(--text-base);
        color: var(--text-primary);
        font-weight: 500;
      }
      .hero-intro {
        margin: 0 0 var(--space-6);
        color: var(--text-secondary);
        max-width: 620px;
      }
      .hero-cta {
        display: flex;
        flex-wrap: wrap;
        gap: var(--space-3);
        margin-bottom: var(--space-6);
      }
      .hero-socials {
        display: flex;
        flex-wrap: wrap;
        gap: var(--space-4);
      }
      .social-link {
        display: inline-flex;
        align-items: center;
        gap: 0.45rem;
        font-size: var(--text-sm);
        color: var(--text-secondary);
      }
      .social-link:hover {
        color: var(--accent-primary);
      }
      .profile-card {
        display: flex;
        flex-direction: column;
        gap: var(--space-4);
        padding: var(--space-5);
      }
      .photo-wrap {
        display: flex;
        justify-content: center;
      }
      .photo-wrap img {
        width: 220px;
        height: 220px;
        border-radius: var(--radius-xl);
        object-fit: cover;
        object-position: center top;
        border: 1px solid var(--border-strong);
      }
      .sql-terminal {
        background: var(--bg-primary);
        border: 1px solid var(--border-subtle);
        border-radius: var(--radius-md);
        overflow: hidden;
      }
      .terminal-bar {
        display: flex;
        justify-content: space-between;
        padding: 0.45rem 0.75rem;
        background: var(--bg-secondary);
        border-bottom: 1px solid var(--border-subtle);
        font-size: 0.72rem;
        color: var(--text-muted);
      }
      .status-ok {
        color: var(--success);
      }
      .sql-terminal pre {
        margin: 0;
        padding: 0.75rem;
        font-size: 0.75rem;
        line-height: 1.5;
        overflow-x: auto;
        color: var(--text-secondary);
      }
      .kw { color: var(--accent-primary); font-weight: 600; }
      .str { color: var(--accent-secondary); }
      .highlights-section {
        background: var(--bg-secondary);
      }
      .alt-bg {
        background: var(--bg-secondary);
      }
      .metric-card {
        display: flex;
        flex-direction: column;
        gap: var(--space-2);
      }
      .metric-value {
        font-size: var(--text-2xl);
        font-weight: 700;
        color: var(--accent-primary);
      }
      .metric-label {
        margin: 0;
        font-size: var(--text-base);
      }
      .metric-note {
        margin: 0;
        font-size: var(--text-xs);
        color: var(--text-secondary);
      }
      .section-header-row {
        display: flex;
        justify-content: space-between;
        align-items: flex-end;
        flex-wrap: wrap;
        gap: var(--space-4);
        margin-bottom: var(--space-8);
      }
      .project-card {
        display: flex;
        flex-direction: column;
        gap: var(--space-3);
      }
      .project-card h3 {
        margin: 0;
        font-size: var(--text-lg);
      }
      .project-card p {
        margin: 0;
        font-size: var(--text-sm);
        color: var(--text-secondary);
        flex: 1;
      }
      .mini-chart {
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
      .project-link {
        display: inline-flex;
        align-items: center;
        gap: 0.4rem;
        font-size: var(--text-sm);
        font-weight: 600;
        margin-top: var(--space-2);
      }
      .cat-title {
        margin: 0 0 var(--space-3);
        font-size: var(--text-base);
      }
      .cta-box {
        display: flex;
        justify-content: space-between;
        align-items: center;
        flex-wrap: wrap;
        gap: var(--space-6);
        padding: var(--space-8);
      }
      .cta-copy h2 {
        margin: var(--space-2) 0;
        font-size: var(--text-2xl);
      }
      .cta-copy p {
        margin: 0;
        color: var(--text-secondary);
      }
      .cta-actions {
        display: flex;
        flex-wrap: wrap;
        gap: var(--space-3);
      }
      @media (max-width: 960px) {
        .hero-inner {
          grid-template-columns: minmax(0, 1fr);
        }
      }
    `
  ]
})
export class HomeComponent implements OnInit {
  readonly portfolio = inject(PortfolioService);
  private readonly analytics = inject(AnalyticsService);
  private readonly resumePreview = inject(ResumePreviewService);
  private readonly seo = inject(SeoService);

  readonly settings = this.portfolio.settings;
  readonly featuredProjects = computed(() =>
    this.portfolio.projects().filter((p) => p.featured).slice(0, 3)
  );
  readonly previewCategories = computed(() =>
    SKILL_CATEGORIES.map((category) => ({
      category,
      items: this.portfolio.skills().filter((s) => s.category === category)
    })).filter((g) => g.items.length > 0)
  );

  ngOnInit(): void {
    const s = this.settings();
    this.seo.updatePageMeta({
      title: s.seoTitle,
      description: s.seoDescription,
      path: '/',
      image: s.ogImageUrl,
      structuredData: {
        '@context': 'https://schema.org',
        '@type': 'Person',
        name: s.displayName,
        jobTitle: s.headline,
        email: `mailto:${s.email}`,
        sameAs: [s.linkedinUrl, s.githubUrl],
        address: {
          '@type': 'PostalAddress',
          addressLocality: 'Chennai',
          addressCountry: 'IN'
        }
      }
    });
  }

  getComparisonBars(cmp: NonNullable<ReturnType<typeof this.featuredProjects>[number]['metricComparison']>): BarChartDatum[] {
    return [
      {
        label: cmp.beforeLabel,
        value: cmp.beforeValue,
        displayValue: `${cmp.beforeValue}${cmp.unit}`
      },
      {
        label: cmp.afterLabel,
        value: cmp.afterValue,
        displayValue: `${cmp.afterValue}${cmp.unit}`,
        highlight: true
      }
    ];
  }

  openResumePreview(): void {
    this.resumePreview.open();
    void this.analytics.trackEvent('navigation_click', { label: 'resume_preview_hero' });
  }

  track(
    eventName: 'resume_download' | 'linkedin_click' | 'github_click' | 'email_click' | 'external_link_click',
    label: string
  ): void {
    void this.analytics.trackEvent(eventName, { label });
  }
}
