import { Component, OnInit, inject, signal } from '@angular/core';
import { WebsiteSettings } from '../../core/models/portfolio.model';
import { AdminDataService } from '../../core/services/admin-data.service';
import { SeoService } from '../../core/services/seo.service';
import { IconComponent } from '../../shared/components/icon.component';

@Component({
  selector: 'app-admin-resume',
  standalone: true,
  imports: [IconComponent],
  template: `
    <div class="admin-page">
      <div class="page-head">
        <div>
          <h1>Resume Management</h1>
          <p>Upload or replace the public PDF resume stored in Firebase Storage (max 5 MB, PDF only).</p>
        </div>
      </div>

      @if (feedback()) {
        <div class="alert alert-success">{{ feedback() }}</div>
      }
      @if (errorMsg()) {
        <div class="alert alert-danger">{{ errorMsg() }}</div>
      }

      @if (settings()) {
        <div class="card resume-card">
          <div class="current-info">
            <app-icon name="file-text" [size]="28" />
            <div>
              <h2>Current Active Resume</h2>
              <p class="mono">{{ settings()!.resumeFileName }}</p>
              @if (settings()!.resumeUpdatedAt) {
                <small>Updated: {{ settings()!.resumeUpdatedAt }}</small>
              }
            </div>
            <a [href]="settings()!.resumeUrl" target="_blank" rel="noopener" class="btn btn-secondary btn-sm">
              <app-icon name="external-link" [size]="15" /> Preview Current PDF
            </a>
          </div>

          <div class="upload-box">
            <label class="btn btn-primary" [class.disabled]="uploading()">
              <app-icon name="download" [size]="16" />
              <span>{{ uploading() ? 'Uploading...' : 'Upload Replacement PDF' }}</span>
              <input type="file" accept="application/pdf" hidden [disabled]="uploading()" (change)="onFileSelected($event)" />
            </label>
            <span class="hint">Strict validation: application/pdf, maximum 5 MB.</span>
          </div>
        </div>
      }
    </div>
  `,
  styles: [
    `
      .admin-page { display: flex; flex-direction: column; gap: var(--space-5); }
      .page-head h1 { margin: 0; font-size: var(--text-2xl); }
      .page-head p { margin: var(--space-1) 0 0; font-size: var(--text-sm); color: var(--text-secondary); }
      .resume-card { display: flex; flex-direction: column; gap: var(--space-6); }
      .current-info { display: flex; align-items: center; gap: var(--space-4); flex-wrap: wrap; }
      .current-info > div { flex: 1; }
      .current-info h2 { margin: 0; font-size: var(--text-lg); }
      .current-info p { margin: 0.25rem 0; color: var(--accent-primary); font-size: var(--text-sm); }
      .current-info small { color: var(--text-muted); }
      .upload-box { display: flex; align-items: center; flex-wrap: wrap; gap: var(--space-4); padding-top: var(--space-4); border-top: 1px solid var(--border-subtle); }
      .hint { font-size: var(--text-xs); color: var(--text-muted); }
    `
  ]
})
export class AdminResumeComponent implements OnInit {
  private readonly adminData = inject(AdminDataService);
  private readonly seo = inject(SeoService);

  readonly settings = signal<WebsiteSettings | null>(null);
  readonly uploading = signal(false);
  readonly feedback = signal<string | null>(null);
  readonly errorMsg = signal<string | null>(null);

  ngOnInit(): void {
    this.seo.updatePageMeta({ title: 'Resume Management | Admin', description: '', noIndex: true });
    void this.load();
  }

  async load(): Promise<void> {
    this.settings.set(await this.adminData.getWebsiteSettings());
  }

  async onFileSelected(event: Event): Promise<void> {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;

    this.uploading.set(true);
    this.feedback.set(null);
    this.errorMsg.set(null);

    try {
      const res = await this.adminData.uploadResumePdf(file);
      this.feedback.set(`Uploaded "${res.fileName}" and updated public resume link.`);
      await this.load();
    } catch (err: unknown) {
      this.errorMsg.set((err as Error).message || 'Resume upload failed.');
    } finally {
      this.uploading.set(false);
    }
  }
}
