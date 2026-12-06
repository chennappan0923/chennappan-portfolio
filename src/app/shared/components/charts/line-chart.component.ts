import { Component, Input, computed, signal } from '@angular/core';

export interface LineChartPoint {
  label: string;
  value: number;
  secondaryValue?: number;
}

@Component({
  selector: 'app-line-chart',
  standalone: true,
  template: `
    <div class="line-chart-wrap">
      <div class="line-header">
        @if (title) {
          <h4>{{ title }}</h4>
        }
        <div class="legend">
          <span class="leg-item"><i class="dot primary"></i>{{ primaryLabel }}</span>
          @if (secondaryLabel) {
            <span class="leg-item"><i class="dot secondary"></i>{{ secondaryLabel }}</span>
          }
        </div>
      </div>

      @if (pointsSignal().length === 0) {
        <p class="empty">No traffic data recorded in this period.</p>
      } @else {
        <svg viewBox="0 0 600 200" class="chart-svg" preserveAspectRatio="none" role="img" [attr.aria-label]="title || 'Traffic chart'">
          <line x1="20" y1="170" x2="585" y2="170" stroke="var(--border-strong)" stroke-width="1" />
          <line x1="20" y1="95" x2="585" y2="95" stroke="var(--border-subtle)" stroke-dasharray="4 4" stroke-width="1" />
          <line x1="20" y1="20" x2="585" y2="20" stroke="var(--border-subtle)" stroke-dasharray="4 4" stroke-width="1" />

          @if (areaPath()) {
            <path [attr.d]="areaPath()" fill="var(--accent-primary-soft)" />
          }
          @if (primaryPath()) {
            <path [attr.d]="primaryPath()" fill="none" stroke="var(--accent-primary)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
          }
          @if (secondaryPath()) {
            <path [attr.d]="secondaryPath()" fill="none" stroke="var(--accent-secondary)" stroke-width="2" stroke-dasharray="5 3" stroke-linecap="round" stroke-linejoin="round" />
          }

          @for (pt of plottedPoints(); track pt.label) {
            <circle [attr.cx]="pt.x" [attr.cy]="pt.y1" r="3.5" fill="var(--accent-primary)">
              <title>{{ pt.label }}: {{ pt.value }}</title>
            </circle>
          }
        </svg>

        <div class="x-labels mono">
          <span>{{ pointsSignal()[0].label }}</span>
          <span>Max: {{ maxVal() }}</span>
          <span>{{ pointsSignal()[pointsSignal().length - 1].label }}</span>
        </div>
      }
    </div>
  `,
  styles: [
    `
      .line-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        flex-wrap: wrap;
        gap: var(--space-2);
        margin-bottom: var(--space-3);
      }
      .line-header h4 {
        margin: 0;
        font-size: var(--text-sm);
        font-weight: 600;
      }
      .legend {
        display: flex;
        gap: var(--space-4);
        font-size: var(--text-xs);
        color: var(--text-secondary);
      }
      .leg-item {
        display: inline-flex;
        align-items: center;
        gap: 0.35rem;
      }
      .dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
      }
      .dot.primary { background: var(--accent-primary); }
      .dot.secondary { background: var(--accent-secondary); }
      .chart-svg {
        width: 100%;
        height: 185px;
      }
      .x-labels {
        display: flex;
        justify-content: space-between;
        font-size: 0.7rem;
        color: var(--text-muted);
        margin-top: var(--space-2);
      }
      .empty {
        margin: 0;
        font-size: var(--text-sm);
        color: var(--text-muted);
      }
    `
  ]
})
export class LineChartComponent {
  @Input() title = '';
  @Input() primaryLabel = 'Visitors';
  @Input() secondaryLabel = '';

  readonly pointsSignal = signal<LineChartPoint[]>([]);

  @Input()
  set points(value: LineChartPoint[]) {
    this.pointsSignal.set(value ?? []);
  }

  readonly maxVal = computed(() => {
    const pts = this.pointsSignal();
    const vals = pts.flatMap((p) => [p.value, p.secondaryValue ?? 0]);
    return Math.max(...vals, 1);
  });

  readonly plottedPoints = computed(() => {
    const pts = this.pointsSignal();
    const max = this.maxVal();
    const n = pts.length;
    if (n === 0) return [];
    const xStart = 24;
    const xEnd = 580;
    const yBottom = 166;
    const yTop = 24;

    return pts.map((p, idx) => {
      const x = n === 1 ? (xStart + xEnd) / 2 : xStart + (idx / (n - 1)) * (xEnd - xStart);
      const y1 = yBottom - (p.value / max) * (yBottom - yTop);
      const y2 =
        p.secondaryValue !== undefined
          ? yBottom - (p.secondaryValue / max) * (yBottom - yTop)
          : null;
      return { x, y1, y2, label: p.label, value: p.value };
    });
  });

  readonly primaryPath = computed(() => {
    const pts = this.plottedPoints();
    if (pts.length === 0) return '';
    return pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y1.toFixed(1)}`).join(' ');
  });

  readonly areaPath = computed(() => {
    const pts = this.plottedPoints();
    if (pts.length < 2) return '';
    const line = this.primaryPath();
    const last = pts[pts.length - 1];
    const first = pts[0];
    return `${line} L ${last.x.toFixed(1)} 170 L ${first.x.toFixed(1)} 170 Z`;
  });

  readonly secondaryPath = computed(() => {
    const pts = this.plottedPoints().filter((p) => p.y2 !== null);
    if (pts.length === 0 || !this.secondaryLabel) return '';
    return pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y2!.toFixed(1)}`).join(' ');
  });
}
