import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AnalyticsService } from '../../core/services/analytics.service';
import { PortfolioService } from '../../core/services/portfolio.service';
import { IconComponent } from './icon.component';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterLink, IconComponent],
  template: `
    <footer class="footer">
      <div class="container footer-grid">
        <div class="footer-brand">
          <div class="brand-line">
            <img
              [src]="portfolio.settings().profilePhotoUrl"
              [alt]="portfolio.settings().displayName"
              class="footer-avatar"
              width="32"
              height="32"
            />
            <strong>{{ portfolio.settings().displayName }}</strong>
          </div>
          <p class="footer-desc">
            {{ portfolio.settings().headline }} — focused on Microsoft SQL Server 2019, T-SQL performance tuning, and ASP.NET Core Web APIs.
          </p>
        </div>

        <div class="footer-col">
          <h4>Portfolio</h4>
          <a routerLink="/about">About Me</a>
          <a routerLink="/skills">Technical Skills</a>
          <a routerLink="/experience">Experience</a>
          <a routerLink="/projects">Projects</a>
          <a routerLink="/education">Education</a>
        </div>

        <div class="footer-col">
          <h4>Connect</h4>
          <a
            [href]="portfolio.getMailtoHref()"
            (click)="track('email_click', 'footer')"
          >
            <app-icon name="mail" [size]="14" /> {{ portfolio.settings().email }}
          </a>
          @if (portfolio.settings().showWhatsApp !== false) {
            <a
              [href]="portfolio.getWhatsAppHref()"
              target="_blank"
              rel="noopener noreferrer"
              (click)="track('external_link_click', 'whatsapp_footer')"
            >
              <app-icon name="whatsapp" [size]="14" /> WhatsApp
            </a>
          }
          <a
            [href]="portfolio.settings().linkedinUrl"
            target="_blank"
            rel="noopener noreferrer"
            (click)="track('linkedin_click', 'footer')"
          >
            <app-icon name="linkedin" [size]="14" /> LinkedIn
          </a>
          <a
            [href]="portfolio.settings().githubUrl"
            target="_blank"
            rel="noopener noreferrer"
            (click)="track('github_click', 'footer')"
          >
            <app-icon name="github" [size]="14" /> GitHub
          </a>
          <a routerLink="/contact">Contact Form</a>
        </div>

        <div class="footer-col">
          <h4>Governance &amp; Admin</h4>
          <a routerLink="/privacy">Analytics &amp; Privacy Notice</a>
          <a routerLink="/admin/login">Admin Console</a>
        </div>
      </div>

      <div class="container footer-bottom">
        <span>&copy; {{ currentYear }} {{ portfolio.settings().displayName }}. Built with Angular &amp; Firebase.</span>
        <span class="mono location-tag">{{ portfolio.settings().location }}</span>
      </div>
    </footer>
  `,
  styles: [
    `
      .footer {
        background: var(--bg-secondary);
        border-top: 1px solid var(--border-subtle);
        padding-top: var(--space-12);
        padding-bottom: var(--space-8);
        margin-top: var(--space-16);
      }
      .footer-grid {
        display: grid;
        grid-template-columns: 2fr 1fr 1.2fr 1fr;
        gap: var(--space-8);
      }
      .brand-line {
        display: flex;
        align-items: center;
        gap: var(--space-2);
        margin-bottom: var(--space-3);
      }
      .footer-avatar {
        width: 32px;
        height: 32px;
        border-radius: var(--radius-full);
        object-fit: cover;
        object-position: center top;
        border: 1px solid var(--accent-primary);
        flex-shrink: 0;
      }
      .footer-desc {
        margin: 0;
        font-size: var(--text-sm);
        color: var(--text-secondary);
        max-width: 340px;
      }
      .footer-col {
        display: flex;
        flex-direction: column;
        gap: var(--space-2);
      }
      .footer-col h4 {
        margin: 0 0 var(--space-2);
        font-size: var(--text-xs);
        text-transform: uppercase;
        letter-spacing: 0.06em;
        color: var(--text-muted);
      }
      .footer-col a {
        display: inline-flex;
        align-items: center;
        gap: 0.45rem;
        font-size: var(--text-sm);
        color: var(--text-secondary);
      }
      .footer-col a:hover {
        color: var(--accent-primary);
      }
      .footer-bottom {
        margin-top: var(--space-10);
        padding-top: var(--space-6);
        border-top: 1px solid var(--border-subtle);
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: var(--space-4);
        font-size: var(--text-xs);
        color: var(--text-muted);
      }
      @media (max-width: 900px) {
        .footer-grid {
          grid-template-columns: 1fr 1fr;
        }
      }
      @media (max-width: 540px) {
        .footer-grid {
          grid-template-columns: 1fr;
        }
        .footer-bottom {
          flex-direction: column;
          align-items: flex-start;
        }
      }
    `
  ]
})
export class FooterComponent {
  readonly portfolio = inject(PortfolioService);
  private readonly analytics = inject(AnalyticsService);
  readonly currentYear = new Date().getFullYear();

  track(
    eventName: 'email_click' | 'linkedin_click' | 'github_click' | 'external_link_click',
    label: string
  ): void {
    void this.analytics.trackEvent(eventName, { label });
  }
}
