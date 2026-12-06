import { Component, Input } from '@angular/core';

export interface BarChartDatum {
  label: string;
  value: number;
  displayValue?: string;
  highlight?: boolean;
}

@Component({
  selector: 'app-bar-chart',
  standalone: true,
  template: `
    <div class="bar-chart">
      @if (title) {
        <h4 class="chart-title">{{ title }}</h4>
      }
      @if (data.length === 0) {
        <p class="chart-empty">No data available for this range.</p>
      } @else {
        <div class="bars">
          @for (item of data; track item.label) {
            <div class="bar-row">
              <div class="bar-meta">
                <span class="bar-label" [title]="item.label">{{ item.label }}</span>
                <span class="bar-val mono">{{ item.displayValue ?? item.value }}</span>
              </div>
              <div class="bar-track">
                <div
                  class="bar-fill"
                  [class.bar-highlight]="item.highlight"
                  [style.width.%]="percent(item.value)"
                ></div>
              </div>
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: [
    `
      .chart-title {
        margin: 0 0 var(--space-4);
        font-size: var(--text-sm);
        font-weight: 600;
        color: var(--text-primary);
      }
      .chart-empty {
        margin: 0;
        font-size: var(--text-sm);
        color: var(--text-muted);
      }
      .bars {
        display: flex;
        flex-direction: column;
        gap: var(--space-3);
      }
      .bar-row {
        display: flex;
        flex-direction: column;
        gap: 0.35rem;
      }
      .bar-meta {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: var(--space-3);
        font-size: var(--text-xs);
      }
      .bar-label {
        color: var(--text-secondary);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .bar-val {
        color: var(--text-primary);
        font-weight: 600;
        flex-shrink: 0;
      }
      .bar-track {
        height: 10px;
        border-radius: var(--radius-full);
        background: var(--bg-secondary);
        overflow: hidden;
      }
      .bar-fill {
        height: 100%;
        border-radius: var(--radius-full);
        background: var(--accent-primary);
        transition: width 400ms ease;
      }
      .bar-fill.bar-highlight {
        background: var(--success);
      }
    `
  ]
})
export class BarChartComponent {
  @Input() title = '';
  @Input() data: BarChartDatum[] = [];

  percent(value: number): number {
    const max = Math.max(...this.data.map((d) => d.value), 1);
    return Math.max(value > 0 ? 4 : 0, Math.round((value / max) * 100));
  }
}
