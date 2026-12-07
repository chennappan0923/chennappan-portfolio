import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AnalyticsService } from '../../core/services/analytics.service';
import { ContactService } from '../../core/services/contact.service';
import { PortfolioService } from '../../core/services/portfolio.service';
import { ResumePreviewService } from '../../core/services/resume-preview.service';
import { SeoService } from '../../core/services/seo.service';
import { IconComponent } from '../../shared/components/icon.component';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [ReactiveFormsModule, IconComponent],
  template: `
    <section class="section">
      <div class="container">
        <div class="section-header">
          <span class="section-eyebrow">Get In Touch</span>
          <h1 class="section-title">Contact &amp; Recruitment Enquiries</h1>
          <p class="section-subtitle">
            Interested in discussing SQL Server development, .NET Core backend engineering, or full-stack opportunities? Send a direct enquiry below.
          </p>
        </div>

        <div class="contact-grid">
          <form [formGroup]="form" (ngSubmit)="onSubmit()" class="card contact-form" novalidate>
            @if (feedback()) {
              <div class="alert" [class.alert-success]="feedback()!.success" [class.alert-danger]="!feedback()!.success">
                <app-icon [name]="feedback()!.success ? 'check' : 'alert-circle'" [size]="18" />
                <span>{{ feedback()!.message }}</span>
              </div>
            }

            <!-- Honeypot spam trap -->
            <div class="sr-only" aria-hidden="true">
              <label for="website-field">Leave blank</label>
              <input id="website-field" type="text" formControlName="honeypot" tabindex="-1" autocomplete="off" />
            </div>

            <div class="grid-2">
              <div class="form-group">
                <label for="name" class="form-label">Name *</label>
                <input
                  id="name"
                  type="text"
                  class="form-control"
                  [class.invalid]="showError('name')"
                  formControlName="name"
                  placeholder="Your full name"
                  (focus)="onFormStart()"
                />
                @if (showError('name')) {
                  <span class="form-error">Please enter your name (at least 2 characters).</span>
                }
              </div>

              <div class="form-group">
                <label for="email" class="form-label">Email *</label>
                <input
                  id="email"
                  type="email"
                  class="form-control"
                  [class.invalid]="showError('email')"
                  formControlName="email"
                  placeholder="recruiter@company.com"
                  (focus)="onFormStart()"
                />
                @if (showError('email')) {
                  <span class="form-error">Please enter a valid email address.</span>
                }
              </div>
            </div>

            <div class="grid-2">
              <div class="form-group">
                <label for="company" class="form-label">Company (optional)</label>
                <input
                  id="company"
                  type="text"
                  class="form-control"
                  formControlName="company"
                  placeholder="Organization name"
                />
              </div>

              <div class="form-group">
                <label for="subject" class="form-label">Subject *</label>
                <input
                  id="subject"
                  type="text"
                  class="form-control"
                  [class.invalid]="showError('subject')"
                  formControlName="subject"
                  placeholder="e.g., SQL Server & .NET Backend Role"
                />
                @if (showError('subject')) {
                  <span class="form-error">Please provide a subject (at least 3 characters).</span>
                }
              </div>
            </div>

            <div class="form-group">
              <label for="message" class="form-label">Message *</label>
              <textarea
                id="message"
                rows="5"
                class="form-control"
                [class.invalid]="showError('message')"
                formControlName="message"
                placeholder="Share role details, interview schedule, or technical discussion topics..."
              ></textarea>
              @if (showError('message')) {
                <span class="form-error">Please enter a message (at least 10 characters).</span>
              }
            </div>

            <div class="form-footer">
              <button type="submit" class="btn btn-primary btn-lg" [disabled]="contactService.submitting()">
                <app-icon name="mail" [size]="18" />
                <span>{{ contactService.submitting() ? 'Sending...' : 'Send Enquiry' }}</span>
              </button>
              <span class="privacy-hint">Enquiries are delivered privately and never shared publicly.</span>
            </div>
          </form>

          <aside class="contact-aside">
            <div class="card aside-card">
              <h2>Direct Channels</h2>

              <a
                [href]="portfolio.getMailtoHref()"
                class="channel-row"
                (click)="track('email_click', 'contact_page')"
              >
                <span class="channel-icon"><app-icon name="mail" [size]="18" /></span>
                <div>
                  <small>Email (Direct)</small>
                  <strong>{{ portfolio.settings().email }}</strong>
                </div>
              </a>

              @if (portfolio.settings().showWhatsApp !== false) {
                <a
                  [href]="portfolio.getWhatsAppHref()"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="channel-row"
                  (click)="track('external_link_click', 'whatsapp_contact')"
                >
                  <span class="channel-icon whatsapp-icon"><app-icon name="whatsapp" [size]="18" /></span>
                  <div>
                    <small>WhatsApp Chat</small>
                    <strong>Message on WhatsApp</strong>
                  </div>
                </a>
              }

              @if (portfolio.settings().showPhonePublicly && portfolio.settings().phone) {
                <a [href]="'tel:' + portfolio.settings().phone" class="channel-row">
                  <span class="channel-icon"><app-icon name="phone" [size]="18" /></span>
                  <div>
                    <small>Phone</small>
                    <strong>{{ portfolio.settings().phone }}</strong>
                  </div>
                </a>
              }

              <a
                [href]="portfolio.settings().linkedinUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="channel-row"
                (click)="track('linkedin_click', 'contact_page')"
              >
                <span class="channel-icon"><app-icon name="linkedin" [size]="18" /></span>
                <div>
                  <small>LinkedIn</small>
                  <strong>/in/chennappan11</strong>
                </div>
              </a>

              <a
                [href]="portfolio.settings().githubUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="channel-row"
                (click)="track('github_click', 'contact_page')"
              >
                <span class="channel-icon"><app-icon name="github" [size]="18" /></span>
                <div>
                  <small>GitHub</small>
                  <strong>chennappan0923</strong>
                </div>
              </a>

              <button
                type="button"
                class="btn btn-secondary"
                style="width: 100%; margin-top: 0.5rem;"
                (click)="openResumePreview()"
              >
                <app-icon name="file-text" [size]="16" />
                <span>Preview &amp; Download Resume</span>
              </button>
            </div>
          </aside>
        </div>
      </div>
    </section>
  `,
  styles: [
    `
      .contact-grid {
        display: grid;
        grid-template-columns: minmax(0, 1.45fr) minmax(0, 0.85fr);
        gap: var(--space-8);
        align-items: start;
      }
      .contact-form {
        display: flex;
        flex-direction: column;
        gap: var(--space-5);
      }
      .form-footer {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: var(--space-3);
      }
      .privacy-hint {
        font-size: var(--text-xs);
        color: var(--text-muted);
      }
      .aside-card {
        display: flex;
        flex-direction: column;
        gap: var(--space-4);
      }
      .aside-card h2 {
        margin: 0;
        font-size: var(--text-lg);
      }
      .channel-row {
        display: flex;
        align-items: center;
        gap: var(--space-3);
        padding: var(--space-3);
        border-radius: var(--radius-md);
        background: var(--bg-secondary);
        border: 1px solid var(--border-subtle);
        color: var(--text-primary);
      }
      .channel-row:hover {
        border-color: var(--accent-primary);
      }
      .channel-icon {
        width: 38px;
        height: 38px;
        border-radius: var(--radius-md);
        background: var(--accent-primary-soft);
        color: var(--accent-primary);
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }
      .channel-row small {
        display: block;
        font-size: var(--text-xs);
        color: var(--text-muted);
      }
      .channel-row strong {
        font-size: var(--text-sm);
        word-break: break-word;
      }
      @media (max-width: 960px) {
        .contact-grid {
          grid-template-columns: minmax(0, 1fr);
        }
      }
    `
  ]
})
export class ContactComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  readonly portfolio = inject(PortfolioService);
  readonly contactService = inject(ContactService);
  private readonly analytics = inject(AnalyticsService);
  private readonly resumePreview = inject(ResumePreviewService);
  private readonly seo = inject(SeoService);

  readonly feedback = signal<{ success: boolean; message: string } | null>(null);
  private startedTracked = false;

  readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(150)]],
    company: ['', [Validators.maxLength(120)]],
    subject: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(150)]],
    message: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(3000)]],
    honeypot: ['']
  });

  ngOnInit(): void {
    this.seo.updatePageMeta({
      title: `Contact | ${this.portfolio.settings().displayName} — SQL Server & .NET Developer`,
      description:
        'Contact Chennappan for SQL Server, T-SQL, and ASP.NET Core backend engineering opportunities.',
      path: '/contact'
    });
  }

  onFormStart(): void {
    if (!this.startedTracked) {
      this.startedTracked = true;
      void this.analytics.trackEvent('contact_form_start', { pagePath: '/contact' });
    }
  }

  showError(field: 'name' | 'email' | 'subject' | 'message'): boolean {
    const ctrl = this.form.controls[field];
    return ctrl.invalid && (ctrl.dirty || ctrl.touched);
  }

  async onSubmit(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const res = await this.contactService.submitEnquiry(this.form.getRawValue());
    this.feedback.set(res);
    if (res.success) {
      this.form.reset();
      this.startedTracked = false;
    }
  }

  openResumePreview(): void {
    this.resumePreview.open();
    void this.analytics.trackEvent('navigation_click', { label: 'resume_preview_contact' });
  }

  track(
    eventName: 'email_click' | 'linkedin_click' | 'github_click' | 'resume_download' | 'external_link_click',
    label: string
  ): void {
    void this.analytics.trackEvent(eventName, { label });
  }
}
