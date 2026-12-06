import { Component, Input } from '@angular/core';

export interface DistributionSegment {
  label: string;
  value: number;
  color?: string;
}

const PALETTE = ['#38BDF8', '#818CF8', '#22C55E', '#F59E0B', '#EC4899', '#94A3B8'];

@Component({
  selector: 'app-donut-chart',
  standalone: true,
  template: `
    <div class="donut-wrap">
      @if (title) {
        <h4>{{ title }}</h4>
      }
      @if (total === 0) {
        <p class="empty">No distribution data recorded.</p>
      } @else {
        <div class="donut-body">
          <svg viewBox="0 0 120 120" class="donut-svg" role="img" [attr.aria-label]="title || 'Distribution'">
            <circle cx="60" cy="60" r="44" fill="none" stroke="var(--bg-secondary)" stroke-width="14" />
            @for (arc of arcs; track arc.label) {
              <circle
                cx="60"
                cy="60"
                r="44"
                fill="none"
                [attr.stroke]="arc.color"
                stroke-width="14"
                [attr.stroke-dasharray]="arc.dashArray"
                [attr.stroke-dashoffset]="arc.dashOffset"
                transform="rotate(-90 60 60)"
              />
            }
            <text x="60" y="64" text-anchor="middle" fill="var(--text-primary)" font-size="16" font-weight="700">
              {{ total }}
            </text>
          </svg>
          <ul class="legend-list">
            @for (seg of arcs; track seg.label) {
              <li>
                <span class="swatch" [style.background]="seg.color"></span>
                <span class="seg-name">{{ seg.label }}</span>
                <span class="seg-pct mono">{{ seg.percent }}%</span>
              </li>
            }
          </ul>
        </div>
      }
    </div>
  `,
  styles: [
    `
      .donut-wrap h4 {
        margin: 0 0 var(--space-4);
        font-size: var(--text-sm);
        font-weight: 600;
      }
      .donut-body {
        display: flex;
        align-items: center;
        gap: var(--space-5);
        flex-wrap: wrap;
      }
      .donut-svg {
        width: 120px;
        height: 120px;
        flex-shrink: 0;
      }
      .legend-list {
        list-style: none;
        margin: 0;
        padding: 0;
        display: flex;
        flex-direction: column;
        gap: var(--space-2);
        flex: 1;
        min-width: 140px;
      }
      .legend-list li {
        display: flex;
        align-items: center;
        gap: var(--space-2);
        font-size: var(--text-xs);
      }
      .swatch {
        width: 10px;
        height: 10px;
        border-radius: 3px;
        flex-shrink: 0;
      }
      .seg-name {
        color: var(--text-secondary);
        flex: 1;
      }
      .seg-pct {
        color: var(--text-primary);
        font-weight: 600;
      }
      .empty {
        margin: 0;
        font-size: var(--text-sm);
        color: var(--text-muted);
      }
    `
  ]
})
export class DonutChartComponent {
  @Input() title = '';
  @Input() segments: DistributionSegment[] = [];

  get total(): number {
    return this.segments.reduce((acc, s) => acc + Math.max(0, s.value), 0);
  }

  get arcs() {
    const sum = this.total;
    if (sum === 0) return [];
    const circumference = 2 * Math.PI * 44;
    let offset = 0;

    return this.segments.map((seg, i) => {
      const ratio = seg.value / sum;
      const length = ratio * circumference;
      const item = {
        label: seg.label,
        value: seg.value,
        percent: Math.round(ratio * 100),
        color: seg.color ?? PALETTE[i % PALETTE.length],
        dashArray: `${length.toFixed(2)} ${(circumference - length).toFixed(2)}`,
        dashOffset: (-offset).toFixed(2)
      };
      offset += length;
      return item;
    });
  }
}
