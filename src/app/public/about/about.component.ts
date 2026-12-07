import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PortfolioService } from '../../core/services/portfolio.service';
import { SeoService } from '../../core/services/seo.service';
import { IconComponent } from '../../shared/components/icon.component';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [RouterLink, IconComponent],
  template: `
    <section class="section">
      <div class="container about-layout">
        <div class="about-main">
          <div class="section-header">
            <span class="section-eyebrow">About Me</span>
            <h1 class="section-title">Engineering Reliable Data &amp; Backend Systems</h1>
            <p class="section-subtitle">
              {{ portfolio.settings().headline }} based in {{ portfolio.settings().location }}.
            </p>
          </div>

          <div class="about-prose card">
            @for (para of portfolio.settings().aboutParagraphs; track $index) {
              <p>{{ para }}</p>
            }
          </div>

          <div class="pillars grid-2">
            <article class="card">
              <div class="pillar-icon"><app-icon name="database" [size]="20" /></div>
              <h3>SQL Server &amp; T-SQL Engineering</h3>
              <p>
                Designing stored procedures, views, triggers, CTEs, window functions, and dynamic SQL built for high-volume transactional reliability across multi-branch ERP workloads.
              </p>
            </article>
            <article class="card">
              <div class="pillar-icon"><app-icon name="zap" [size]="20" /></div>
              <h3>Query Performance Tuning</h3>
              <p>
                Investigating execution plans, eliminating scans and key lookups, designing clustered/non-clustered indexes, and rewriting predicates to be SARGable on 30M+ row tables.
              </p>
            </article>
            <article class="card">
              <div class="pillar-icon"><app-icon name="server" [size]="20" /></div>
              <h3>ASP.NET Core &amp; Dapper APIs</h3>
              <p>
                Building clean RESTful APIs in C# and .NET Core using Dapper for stored-procedure performance and Entity Framework Core for entity workflows, secured with role-based authorization.
              </p>
            </article>
            <article class="card">
              <div class="pillar-icon"><app-icon name="layers" [size]="20" /></div>
              <h3>Full-Stack Delivery &amp; Production Support</h3>
              <p>
                Collaborating with Angular frontend teams on REST integration, IIS deployments, database release migrations, and root-cause troubleshooting in live production environments.
              </p>
            </article>
          </div>
        </div>

        <aside class="about-aside">
          <div class="card profile-summary">
            <img
              [src]="portfolio.settings().profilePhotoUrl"
              [alt]="portfolio.settings().displayName"
              class="aside-photo"
              width="140"
              height="140"
            />
            <h2>{{ portfolio.settings().displayName }}</h2>
            <p class="role">{{ portfolio.settings().headline }}</p>
            <div class="meta-list">
              <div><app-icon name="map-pin" [size]="15" /> {{ portfolio.settings().location }}</div>
              <div><app-icon name="briefcase" [size]="15" /> 3+ Years Experience</div>
              <div>
                <app-icon name="mail" [size]="15" />
                <a [href]="portfolio.getMailtoHref()">{{ portfolio.settings().email }}</a>
              </div>
            </div>
            <div class="aside-actions">
              <a routerLink="/projects" class="btn btn-primary btn-sm">Explore Projects</a>
              <a routerLink="/contact" class="btn btn-secondary btn-sm">Get in Touch</a>
            </div>
          </div>
        </aside>
      </div>
    </section>
  `,
  styles: [
    `
      .about-layout {
        display: grid;
        grid-template-columns: minmax(0, 1.55fr) minmax(0, 0.75fr);
        gap: var(--space-8);
        align-items: start;
      }
      .about-prose {
        display: flex;
        flex-direction: column;
        gap: var(--space-4);
        margin-bottom: var(--space-8);
      }
      .about-prose p {
        margin: 0;
        color: var(--text-secondary);
        font-size: var(--text-base);
      }
      .pillar-icon {
        width: 40px;
        height: 40px;
        border-radius: var(--radius-md);
        background: var(--accent-primary-soft);
        color: var(--accent-primary);
        display: inline-flex;
        align-items: center;
        justify-content: center;
        margin-bottom: var(--space-3);
      }
      .pillars h3 {
        margin: 0 0 var(--space-2);
        font-size: var(--text-base);
      }
      .pillars p {
        margin: 0;
        font-size: var(--text-sm);
        color: var(--text-secondary);
      }
      .profile-summary {
        position: sticky;
        top: calc(var(--header-height) + var(--space-4));
        text-align: center;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: var(--space-3);
      }
      .aside-photo {
        width: 132px;
        height: 132px;
        border-radius: var(--radius-lg);
        object-fit: cover;
        object-position: center top;
        border: 1px solid var(--border-strong);
      }
      .profile-summary h2 {
        margin: 0;
        font-size: var(--text-xl);
      }
      .role {
        margin: 0;
        font-size: var(--text-sm);
        color: var(--accent-primary);
        font-weight: 600;
      }
      .meta-list {
        width: 100%;
        display: flex;
        flex-direction: column;
        gap: var(--space-2);
        padding-block: var(--space-3);
        border-block: 1px solid var(--border-subtle);
        font-size: var(--text-xs);
        color: var(--text-secondary);
        text-align: left;
      }
      .meta-list div {
        display: flex;
        align-items: center;
        gap: var(--space-2);
      }
      .aside-actions {
        width: 100%;
        display: flex;
        flex-direction: column;
        gap: var(--space-2);
      }
      @media (max-width: 960px) {
        .about-layout {
          grid-template-columns: minmax(0, 1fr);
        }
      }
    `
  ]
})
export class AboutComponent implements OnInit {
  readonly portfolio = inject(PortfolioService);
  private readonly seo = inject(SeoService);

  ngOnInit(): void {
    this.seo.updatePageMeta({
      title: `About | ${this.portfolio.settings().displayName} — SQL Server & .NET Developer`,
      description:
        'Learn about Chennappan’s 3+ years of software development experience in Microsoft SQL Server 2019, T-SQL optimization, C#, ASP.NET Core Web API, and Angular integration.',
      path: '/about'
    });
  }
}
