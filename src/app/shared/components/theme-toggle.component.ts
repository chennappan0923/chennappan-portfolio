import { Component, inject } from '@angular/core';
import { AnalyticsService } from '../../core/services/analytics.service';
import { ThemeService } from '../../core/services/theme.service';
import { IconComponent } from './icon.component';

@Component({
  selector: 'app-theme-toggle',
  standalone: true,
  imports: [IconComponent],
  template: `
    <button
      type="button"
      class="theme-btn"
      (click)="onToggle()"
      [attr.aria-label]="themeService.theme() === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'"
      [title]="themeService.theme() === 'dark' ? 'Light theme' : 'Dark theme'"
    >
      <app-icon [name]="themeService.theme() === 'dark' ? 'sun' : 'moon'" [size]="18" />
    </button>
  `,
  styles: [
    `
      .theme-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 38px;
        height: 38px;
        border-radius: var(--radius-md);
        border: 1px solid var(--border-subtle);
        background: var(--bg-card);
        color: var(--text-secondary);
        transition: all var(--transition-fast);
      }
      .theme-btn:hover {
        color: var(--accent-primary);
        border-color: var(--accent-primary);
        background: var(--bg-hover);
      }
    `
  ]
})
export class ThemeToggleComponent {
  readonly themeService = inject(ThemeService);
  private readonly analytics = inject(AnalyticsService);

  onToggle(): void {
    const next = this.themeService.toggleTheme();
    void this.analytics.trackEvent('theme_change', { label: next });
  }
}
