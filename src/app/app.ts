import { Component, OnInit, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AnalyticsService } from './core/services/analytics.service';
import { ThemeService } from './core/services/theme.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  template: '<router-outlet />'
})
export class App implements OnInit {
  private readonly analytics = inject(AnalyticsService);
  private readonly theme = inject(ThemeService);

  ngOnInit(): void {
    // ThemeService initializes immediately on injection; start privacy-respecting analytics
    void this.theme.theme();
    this.analytics.init();
  }
}
