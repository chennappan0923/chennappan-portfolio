import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';

export type ThemeMode = 'dark' | 'light';

const THEME_STORAGE_KEY = 'portfolio_theme';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly document = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  readonly theme = signal<ThemeMode>('dark');

  constructor() {
    this.initTheme();
  }

  private initTheme(): void {
    if (!this.isBrowser) {
      this.applyTheme('dark', false);
      return;
    }

    let initial: ThemeMode = 'dark';
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'light' || saved === 'dark') {
        initial = saved;
      } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
        initial = 'light';
      }
    } catch {
      initial = 'dark';
    }

    this.applyTheme(initial, false);
  }

  toggleTheme(): ThemeMode {
    const next: ThemeMode = this.theme() === 'dark' ? 'light' : 'dark';
    this.applyTheme(next, true);
    return next;
  }

  setTheme(mode: ThemeMode): void {
    this.applyTheme(mode, true);
  }

  private applyTheme(mode: ThemeMode, persist: boolean): void {
    this.theme.set(mode);
    const root = this.document.documentElement;
    root.setAttribute('data-theme', mode);

    const themeColorMeta = this.document.querySelector('meta[name="theme-color"]');
    if (themeColorMeta) {
      themeColorMeta.setAttribute('content', mode === 'dark' ? '#0B0F19' : '#F8FAFC');
    }

    if (persist && this.isBrowser) {
      try {
        localStorage.setItem(THEME_STORAGE_KEY, mode);
      } catch {
        // Ignore storage quota errors
      }
    }
  }
}
