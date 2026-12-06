import { Component, OnInit, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { PortfolioService } from '../../core/services/portfolio.service';
import { AnalyticsConsentComponent } from '../components/analytics-consent.component';
import { FooterComponent } from '../components/footer.component';
import { NavbarComponent } from '../components/navbar.component';

@Component({
  selector: 'app-public-layout',
  standalone: true,
  imports: [RouterOutlet, NavbarComponent, FooterComponent, AnalyticsConsentComponent],
  template: `
    <div class="public-shell">
      <app-navbar />
      <main class="main-content">
        <router-outlet />
      </main>
      <app-footer />
      <app-analytics-consent />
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
    `
  ]
})
export class PublicLayoutComponent implements OnInit {
  private readonly portfolio = inject(PortfolioService);

  ngOnInit(): void {
    void this.portfolio.loadPublicPortfolio(true);
  }
}
