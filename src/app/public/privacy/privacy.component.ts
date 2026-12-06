import { Component, OnInit, inject } from '@angular/core';
import { AnalyticsService } from '../../core/services/analytics.service';
import { SeoService } from '../../core/services/seo.service';
import { IconComponent } from '../../shared/components/icon.component';

@Component({
  selector: 'app-privacy',
  standalone: true,
  imports: [IconComponent],
  template: `
    <section class="section">
      <div class="container privacy-wrap">
        <div class="section-header">
          <span class="section-eyebrow">Transparency &amp; Governance</span>
          <h1 class="section-title">Analytics &amp; Privacy Notice</h1>
          <p class="section-subtitle">
            How visitor analytics work on this portfolio and how you can opt out at any time.
          </p>
        </div>

        <div class="card privacy-card">
          <h2>What Is Collected</h2>
          <ul>
            <li>Randomly generated anonymous visitor &amp; session IDs (cannot identify you personally).</li>
            <li>Visited public pages, referring domain, UTM parameters, device category, browser family, and OS.</li>
            <li>Engagement events such as project detail views, resume downloads, theme changes, and navigation clicks.</li>
            <li>Approximate timezone-derived region or aggregate country via Google Analytics 4.</li>
          </ul>

          <h2>What Is Never Collected</h2>
          <ul>
            <li>Real names, personal email addresses (unless explicitly submitted through the contact form), or passwords.</li>
            <li>Raw IP addresses stored in Firestore, exact street addresses, precise GPS coordinates, or browser fingerprints.</li>
          </ul>

          <h2>Your Analytics Preference</h2>
          <p class="status-line">
            Current status:
            <strong class="mono">
              @switch (analytics.consentState()) {
                @case ('granted') { Analytics Enabled }
                @case ('denied') { Opted Out }
                @default { Pending Choice }
              }
            </strong>
          </p>

          <div class="pref-actions">
            <button type="button" class="btn btn-primary btn-sm" (click)="analytics.grantConsent()">
              <app-icon name="check" [size]="15" /> Enable Privacy-Respecting Analytics
            </button>
            <button type="button" class="btn btn-secondary btn-sm" (click)="analytics.optOut()">
              <app-icon name="shield" [size]="15" /> Opt Out of Analytics
            </button>
          </div>
        </div>
      </div>
    </section>
  `,
  styles: [
    `
      .privacy-wrap {
        max-width: 820px;
      }
      .privacy-card {
        display: flex;
        flex-direction: column;
        gap: var(--space-4);
      }
      .privacy-card h2 {
        margin: var(--space-2) 0 0;
        font-size: var(--text-lg);
      }
      .privacy-card ul {
        margin: 0;
        padding-left: 1.25rem;
        color: var(--text-secondary);
        display: flex;
        flex-direction: column;
        gap: var(--space-2);
        font-size: var(--text-sm);
      }
      .status-line {
        margin: 0;
        color: var(--text-secondary);
      }
      .pref-actions {
        display: flex;
        flex-wrap: wrap;
        gap: var(--space-3);
      }
    `
  ]
})
export class PrivacyComponent implements OnInit {
  readonly analytics = inject(AnalyticsService);
  private readonly seo = inject(SeoService);

  ngOnInit(): void {
    this.seo.updatePageMeta({
      title: 'Analytics & Privacy Notice | Chennappan Portfolio',
      description: 'Privacy notice and opt-out controls for Chennappan developer portfolio analytics.',
      path: '/privacy'
    });
  }
}
