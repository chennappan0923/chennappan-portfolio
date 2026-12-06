import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AnalyticsService } from '../../core/services/analytics.service';
import { IconComponent } from './icon.component';

@Component({
  selector: 'app-analytics-consent',
  standalone: true,
  imports: [RouterLink, IconComponent],
  template: `
    @if (analytics.consentState() === 'pending') {
      <aside class="consent-bar" role="dialog" aria-label="Analytics privacy notice">
        <div class="consent-text">
          <app-icon name="shield" [size]="18" />
          <p>
            This portfolio records privacy-respecting anonymous visit metrics (no names, emails, raw IPs, or precise GPS).
            <a routerLink="/privacy">Privacy details</a>.
          </p>
        </div>
        <div class="consent-actions">
          <button type="button" class="btn btn-ghost btn-sm" (click)="analytics.optOut()">Opt out</button>
          <button type="button" class="btn btn-primary btn-sm" (click)="analytics.grantConsent()">Accept</button>
        </div>
      </aside>
    }
  `,
  styles: [
    `
      .consent-bar {
        position: fixed;
        bottom: var(--space-4);
        left: 50%;
        transform: translateX(-50%);
        z-index: var(--z-toast);
        width: min(760px, calc(100vw - 2rem));
        background: var(--bg-elevated);
        border: 1px solid var(--border-strong);
        border-radius: var(--radius-lg);
        padding: var(--space-3) var(--space-4);
        box-shadow: var(--shadow-lg);
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--space-4);
      }
      .consent-text {
        display: flex;
        align-items: center;
        gap: var(--space-3);
        color: var(--accent-primary);
      }
      .consent-text p {
        margin: 0;
        font-size: var(--text-xs);
        color: var(--text-secondary);
      }
      .consent-actions {
        display: flex;
        align-items: center;
        gap: var(--space-2);
        flex-shrink: 0;
      }
      @media (max-width: 640px) {
        .consent-bar {
          flex-direction: column;
          align-items: stretch;
        }
        .consent-actions {
          justify-content: flex-end;
        }
      }
    `
  ]
})
export class AnalyticsConsentComponent {
  readonly analytics = inject(AnalyticsService);
}
