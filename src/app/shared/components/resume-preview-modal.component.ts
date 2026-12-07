import { Component, HostListener, computed, inject } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { AnalyticsService } from '../../core/services/analytics.service';
import { PortfolioService } from '../../core/services/portfolio.service';
import { ResumePreviewService } from '../../core/services/resume-preview.service';
import { IconComponent } from './icon.component';

@Component({
  selector: 'app-resume-preview-modal',
  standalone: true,
  imports: [IconComponent],
  template: `
    @if (preview.isOpen()) {
      <div class="resume-backdrop" (click)="preview.close()">
        <div
          class="resume-modal card"
          role="dialog"
          aria-modal="true"
          aria-label="Resume Preview"
          (click)="$event.stopPropagation()"
        >
          <header class="modal-head">
            <div class="modal-title">
              <app-icon name="file-text" [size]="18" />
              <strong>{{ portfolio.settings().resumeFileName }}</strong>
            </div>
            <div class="modal-actions">
              <a
                [href]="portfolio.settings().resumeUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="btn btn-secondary btn-sm"
                (click)="trackDownload('preview_open_tab')"
              >
                <app-icon name="external-link" [size]="14" />
                <span>Open Tab</span>
              </a>
              <a
                [href]="portfolio.settings().resumeUrl"
                [download]="portfolio.settings().resumeFileName"
                class="btn btn-primary btn-sm"
                (click)="trackDownload('preview_download')"
              >
                <app-icon name="download" [size]="14" />
                <span>Download PDF</span>
              </a>
              <button
                type="button"
                class="close-icon-btn"
                aria-label="Close resume preview"
                (click)="preview.close()"
              >
                <app-icon name="x" [size]="18" />
              </button>
            </div>
          </header>

          <div class="viewer-body">
            <iframe
              [src]="safePdfUrl()"
              title="Chennappan Resume Preview"
              class="pdf-frame"
            ></iframe>
          </div>

          <footer class="modal-foot">
            <span>On mobile browsers that block inline PDF viewers, use <strong>Open Tab</strong> or <strong>Download PDF</strong> above.</span>
          </footer>
        </div>
      </div>
    }
  `,
  styles: [
    `
      .resume-backdrop {
        position: fixed;
        inset: 0;
        background: rgba(5, 8, 16, 0.78);
        backdrop-filter: blur(4px);
        z-index: var(--z-modal);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: var(--space-4);
      }
      .resume-modal {
        width: min(960px, 100%);
        height: min(88dvh, 860px);
        padding: 0;
        overflow: hidden;
        display: flex;
        flex-direction: column;
      }
      .modal-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: var(--space-3);
        padding: var(--space-3) var(--space-4);
        border-bottom: 1px solid var(--border-subtle);
        background: var(--bg-secondary);
      }
      .modal-title {
        display: flex;
        align-items: center;
        gap: var(--space-2);
        color: var(--text-primary);
        font-size: var(--text-sm);
      }
      .modal-actions {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: var(--space-2);
      }
      .close-icon-btn {
        width: 34px;
        height: 34px;
        border-radius: var(--radius-md);
        border: 1px solid var(--border-subtle);
        background: var(--bg-card);
        color: var(--text-primary);
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }
      .close-icon-btn:hover {
        border-color: var(--danger);
        color: var(--danger);
      }
      .viewer-body {
        flex: 1;
        min-height: 0;
        background: #1e293b;
      }
      .pdf-frame {
        width: 100%;
        height: 100%;
        border: none;
      }
      .modal-foot {
        padding: var(--space-2) var(--space-4);
        font-size: var(--text-xs);
        color: var(--text-muted);
        background: var(--bg-secondary);
        border-top: 1px solid var(--border-subtle);
        text-align: center;
      }
    `
  ]
})
export class ResumePreviewModalComponent {
  readonly preview = inject(ResumePreviewService);
  readonly portfolio = inject(PortfolioService);
  private readonly analytics = inject(AnalyticsService);
  private readonly sanitizer = inject(DomSanitizer);

  readonly safePdfUrl = computed<SafeResourceUrl>(() =>
    this.sanitizer.bypassSecurityTrustResourceUrl(
      `${this.portfolio.settings().resumeUrl}#toolbar=1&navpanes=0`
    )
  );

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.preview.isOpen()) {
      this.preview.close();
    }
  }

  trackDownload(label: string): void {
    void this.analytics.trackEvent('resume_download', { label });
  }
}
