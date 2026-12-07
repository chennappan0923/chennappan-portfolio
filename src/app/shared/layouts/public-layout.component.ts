import { Component, OnInit, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AnalyticsService } from '../../core/services/analytics.service';
import { PortfolioService } from '../../core/services/portfolio.service';
import { AnalyticsConsentComponent } from '../components/analytics-consent.component';
import { FooterComponent } from '../components/footer.component';
import { IconComponent } from '../components/icon.component';
import { NavbarComponent } from '../components/navbar.component';
import { ResumePreviewModalComponent } from '../components/resume-preview-modal.component';

@Component({
  selector: 'app-public-layout',
  standalone: true,
  imports: [
    RouterOutlet,
    NavbarComponent,
    FooterComponent,
    AnalyticsConsentComponent,
    ResumePreviewModalComponent,
    IconComponent
  ],
  template: `
    <div class="public-shell">
      <app-navbar />
      <main class="main-content">
        <router-outlet />
      </main>
      <app-footer />
      <app-analytics-consent />
      <app-resume-preview-modal />

      @if (portfolio.settings().showWhatsApp !== false) {
        <a
          [href]="portfolio.getWhatsAppHref()"
          target="_blank"
          rel="noopener noreferrer"
          class="whatsapp-fab"
          aria-label="Chat on WhatsApp"
          title="Chat with Chennappan on WhatsApp"
          (click)="onWhatsAppClick()"
        >
          <app-icon name="whatsapp" [size]="22" />
          <span class="fab-label">WhatsApp</span>
        </a>
      }
    </div>
  `,
  styles: [
    `
      .public-shell {
        min-height: 100dvh;
        display: flex;
        flex-direction: column;
      }
      .main-content {
        flex: 1;
      }
      .whatsapp-fab {
        position: fixed;
        right: var(--space-5);
        bottom: var(--space-5);
        z-index: var(--z-sticky);
        display: inline-flex;
        align-items: center;
        gap: var(--space-2);
        padding: 0.72rem 1.05rem;
        border-radius: var(--radius-full);
        background: #16a34a;
        color: #ffffff;
        font-size: var(--text-sm);
        font-weight: 600;
        box-shadow: var(--shadow-lg);
        border: 1px solid rgba(255, 255, 255, 0.22);
        transition: transform var(--transition-fast), background-color var(--transition-fast);
      }
      .whatsapp-fab:hover {
        background: #15803d;
        color: #ffffff;
        transform: translateY(-2px);
      }
      @media (max-width: 640px) {
        .whatsapp-fab {
          right: var(--space-4);
          bottom: 5.5rem;
          padding: 0.72rem;
        }
        .fab-label {
          display: none;
        }
      }
    `
  ]
})
export class PublicLayoutComponent implements OnInit {
  readonly portfolio = inject(PortfolioService);
  private readonly analytics = inject(AnalyticsService);

  ngOnInit(): void {
    void this.portfolio.loadPublicPortfolio(true);
  }

  onWhatsAppClick(): void {
    void this.analytics.trackEvent('external_link_click', { label: 'whatsapp_fab' });
  }
}
