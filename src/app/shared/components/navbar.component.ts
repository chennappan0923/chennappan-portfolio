import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AnalyticsService } from '../../core/services/analytics.service';
import { PortfolioService } from '../../core/services/portfolio.service';
import { ResumePreviewService } from '../../core/services/resume-preview.service';
import { IconComponent } from './icon.component';
import { ThemeToggleComponent } from './theme-toggle.component';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, IconComponent, ThemeToggleComponent],
  template: `
    <header class="navbar">
      <div class="container navbar-inner">
        <a routerLink="/" class="brand" (click)="onNavClick('brand_home')">
          <img
            [src]="portfolio.settings().profilePhotoUrl"
            [alt]="portfolio.settings().displayName"
            class="brand-avatar"
            width="38"
            height="38"
          />
          <span class="brand-text">
            <strong>{{ portfolio.settings().displayName }}</strong>
            <small>SQL Server &amp; .NET</small>
          </span>
        </a>

        <nav class="nav-desktop" aria-label="Main Navigation">
          @for (item of navItems; track item.path) {
            <a
              [routerLink]="item.path"
              routerLinkActive="active"
              [routerLinkActiveOptions]="{ exact: item.exact }"
              class="nav-link"
              (click)="onNavClick(item.label)"
            >
              {{ item.label }}
            </a>
          }
        </nav>

        <div class="nav-actions">
          <button
            type="button"
            class="btn btn-secondary btn-sm hide-mobile"
            (click)="onOpenResumePreview('navbar')"
          >
            <app-icon name="file-text" [size]="15" />
            <span>Resume</span>
          </button>

          <app-theme-toggle />

          <button
            type="button"
            class="mobile-menu-btn"
            (click)="mobileOpen.set(!mobileOpen())"
            [attr.aria-expanded]="mobileOpen()"
            aria-label="Toggle navigation menu"
          >
            <app-icon [name]="mobileOpen() ? 'x' : 'menu'" [size]="20" />
          </button>
        </div>
      </div>

      @if (mobileOpen()) {
        <nav class="nav-mobile" aria-label="Mobile Navigation">
          @for (item of navItems; track item.path) {
            <a
              [routerLink]="item.path"
              routerLinkActive="active"
              [routerLinkActiveOptions]="{ exact: item.exact }"
              class="mobile-link"
              (click)="mobileOpen.set(false); onNavClick(item.label)"
            >
              {{ item.label }}
            </a>
          }
          <button
            type="button"
            class="btn btn-primary btn-sm mobile-resume"
            (click)="mobileOpen.set(false); onOpenResumePreview('navbar_mobile')"
          >
            <app-icon name="file-text" [size]="16" />
            <span>Preview &amp; Download Resume</span>
          </button>
        </nav>
      }
    </header>
  `,
  styles: [
    `
      .navbar {
        position: sticky;
        top: 0;
        z-index: var(--z-header);
        height: var(--header-height);
        background: var(--bg-glass);
        backdrop-filter: blur(12px);
        border-bottom: 1px solid var(--border-subtle);
      }
      .navbar-inner {
        height: 100%;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--space-4);
      }
      .brand {
        display: inline-flex;
        align-items: center;
        gap: var(--space-3);
        color: var(--text-primary);
      }
      .brand-avatar {
        width: 38px;
        height: 38px;
        border-radius: var(--radius-full);
        object-fit: cover;
        object-position: center top;
        border: 1.5px solid var(--accent-primary);
        flex-shrink: 0;
      }
      .brand-text {
        display: flex;
        flex-direction: column;
        line-height: 1.15;
      }
      .brand-text strong {
        font-size: var(--text-sm);
        letter-spacing: 0.02em;
      }
      .brand-text small {
        font-size: 0.72rem;
        color: var(--text-muted);
      }
      .nav-desktop {
        display: flex;
        align-items: center;
        gap: 0.25rem;
      }
      .nav-link {
        padding: 0.45rem 0.75rem;
        border-radius: var(--radius-md);
        font-size: var(--text-sm);
        font-weight: 500;
        color: var(--text-secondary);
        transition: all var(--transition-fast);
      }
      .nav-link:hover,
      .nav-link.active {
        color: var(--accent-primary);
        background: var(--bg-hover);
      }
      .nav-actions {
        display: flex;
        align-items: center;
        gap: var(--space-2);
      }
      .mobile-menu-btn {
        display: none;
        align-items: center;
        justify-content: center;
        width: 38px;
        height: 38px;
        border-radius: var(--radius-md);
        border: 1px solid var(--border-subtle);
        background: var(--bg-card);
        color: var(--text-primary);
      }
      .nav-mobile {
        display: none;
      }
      @media (max-width: 960px) {
        .nav-desktop {
          display: none;
        }
        .mobile-menu-btn {
          display: inline-flex;
        }
        .nav-mobile {
          display: flex;
          flex-direction: column;
          gap: var(--space-2);
          padding: var(--space-4);
          background: var(--bg-card);
          border-bottom: 1px solid var(--border-subtle);
          box-shadow: var(--shadow-md);
        }
        .mobile-link {
          padding: 0.65rem 0.85rem;
          border-radius: var(--radius-md);
          color: var(--text-secondary);
          font-weight: 500;
        }
        .mobile-link.active,
        .mobile-link:hover {
          background: var(--bg-hover);
          color: var(--accent-primary);
        }
        .mobile-resume {
          margin-top: var(--space-2);
        }
      }
      @media (max-width: 520px) {
        .hide-mobile {
          display: none;
        }
      }
    `
  ]
})
export class NavbarComponent {
  readonly portfolio = inject(PortfolioService);
  private readonly analytics = inject(AnalyticsService);
  private readonly resumePreview = inject(ResumePreviewService);

  readonly mobileOpen = signal(false);

  readonly navItems = [
    { label: 'Home', path: '/', exact: true },
    { label: 'About', path: '/about', exact: false },
    { label: 'Skills', path: '/skills', exact: false },
    { label: 'Experience', path: '/experience', exact: false },
    { label: 'Projects', path: '/projects', exact: false },
    { label: 'Education', path: '/education', exact: false },
    { label: 'Contact', path: '/contact', exact: false }
  ];

  onNavClick(label: string): void {
    void this.analytics.trackEvent('navigation_click', { label });
  }

  onOpenResumePreview(label: string): void {
    this.resumePreview.open();
    void this.analytics.trackEvent('navigation_click', { label: `resume_preview_${label}` });
  }
}
