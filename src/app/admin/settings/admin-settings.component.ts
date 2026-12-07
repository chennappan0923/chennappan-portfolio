import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { INITIAL_WEBSITE_SETTINGS } from '../../core/data/initial-portfolio.data';
import { AdminDataService } from '../../core/services/admin-data.service';
import { SeoService } from '../../core/services/seo.service';

@Component({
  selector: 'app-admin-settings',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <div class="admin-page">
      <div class="page-head">
        <h1>Website &amp; Profile Settings</h1>
        <p>Configure public identity, availability badge, social links, profile photo, and SEO metadata.</p>
      </div>

      @if (feedback()) {
        <div class="alert alert-success">{{ feedback() }}</div>
      }
      @if (errorMsg()) {
        <div class="alert alert-danger">{{ errorMsg() }}</div>
      }

      <form [formGroup]="form" (ngSubmit)="save()" class="card settings-form">
        <div class="grid-2">
          <div class="form-group">
            <label class="form-label">Display Name *</label>
            <input class="form-control" formControlName="displayName" />
          </div>
          <div class="form-group">
            <label class="form-label">Professional Headline *</label>
            <input class="form-control" formControlName="headline" />
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">Hero Tagline Quote *</label>
          <input class="form-control" formControlName="tagline" />
        </div>

        <div class="form-group">
          <label class="form-label">Short Introduction *</label>
          <textarea rows="2" class="form-control" formControlName="shortIntro"></textarea>
        </div>

        <div class="form-group">
          <label class="form-label">About Paragraphs (separate paragraphs with blank line)</label>
          <textarea rows="6" class="form-control" formControlName="aboutText"></textarea>
        </div>

        <div class="grid-4">
          <div class="form-group">
            <label class="form-label">Public Email *</label>
            <input type="email" class="form-control" formControlName="email" />
          </div>
          <div class="form-group">
            <label class="form-label">Phone</label>
            <input class="form-control" formControlName="phone" />
          </div>
          <div class="form-group">
            <label class="form-label">WhatsApp Number (with country code)</label>
            <input class="form-control" formControlName="whatsappNumber" placeholder="916369042612" />
          </div>
          <div class="form-group">
            <label class="form-label">Location</label>
            <input class="form-control" formControlName="location" />
          </div>
        </div>

        <div class="grid-2">
          <div class="form-group">
            <label class="form-label">LinkedIn URL</label>
            <input class="form-control" formControlName="linkedinUrl" />
          </div>
          <div class="form-group">
            <label class="form-label">GitHub URL</label>
            <input class="form-control" formControlName="githubUrl" />
          </div>
        </div>

        <div class="grid-2">
          <div class="form-group">
            <label class="form-label">Availability Status Text</label>
            <input class="form-control" formControlName="availabilityStatus" />
          </div>
          <div class="form-group">
            <label class="form-label">Profile Photo</label>
            <div class="upload-row">
              <input class="form-control" formControlName="profilePhotoUrl" />
              <label class="btn btn-secondary btn-sm">
                Upload
                <input type="file" accept="image/*" hidden (change)="onUploadPhoto($event)" />
              </label>
            </div>
          </div>
        </div>

        <div class="toggles">
          <label class="check-label"><input type="checkbox" formControlName="availabilityActive" /> Show Availability Badge</label>
          <label class="check-label"><input type="checkbox" formControlName="showPhonePublicly" /> Display Phone Number Publicly</label>
          <label class="check-label"><input type="checkbox" formControlName="showWhatsApp" /> Enable WhatsApp Integration</label>
        </div>

        <div class="grid-2">
          <div class="form-group">
            <label class="form-label">SEO Title</label>
            <input class="form-control" formControlName="seoTitle" />
          </div>
          <div class="form-group">
            <label class="form-label">OG Social Image URL</label>
            <input class="form-control" formControlName="ogImageUrl" />
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">SEO Meta Description</label>
          <textarea rows="2" class="form-control" formControlName="seoDescription"></textarea>
        </div>

        <div>
          <button type="submit" class="btn btn-primary" [disabled]="saving()">
            {{ saving() ? 'Saving...' : 'Save Settings' }}
          </button>
        </div>
      </form>
    </div>
  `,
  styles: [
    `
      .admin-page { display: flex; flex-direction: column; gap: var(--space-5); }
      .page-head h1 { margin: 0; font-size: var(--text-2xl); }
      .page-head p { margin: var(--space-1) 0 0; font-size: var(--text-sm); color: var(--text-secondary); }
      .settings-form { display: flex; flex-direction: column; gap: var(--space-4); }
      .upload-row { display: flex; gap: var(--space-2); align-items: center; }
      .toggles { display: flex; flex-wrap: wrap; gap: var(--space-6); }
      .check-label { display: inline-flex; align-items: center; gap: 0.45rem; font-size: var(--text-sm); }
    `
  ]
})
export class AdminSettingsComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly adminData = inject(AdminDataService);
  private readonly seo = inject(SeoService);

  readonly saving = signal(false);
  readonly feedback = signal<string | null>(null);
  readonly errorMsg = signal<string | null>(null);
  private currentResume = {
    resumeUrl: INITIAL_WEBSITE_SETTINGS.resumeUrl,
    resumeFileName: INITIAL_WEBSITE_SETTINGS.resumeFileName,
    resumeUpdatedAt: INITIAL_WEBSITE_SETTINGS.resumeUpdatedAt
  };

  readonly form = this.fb.nonNullable.group({
    displayName: ['', Validators.required],
    headline: ['', Validators.required],
    tagline: ['', Validators.required],
    shortIntro: ['', Validators.required],
    aboutText: [''],
    email: ['', [Validators.required, Validators.email]],
    phone: [''],
    whatsappNumber: ['916369042612'],
    location: [''],
    linkedinUrl: [''],
    githubUrl: [''],
    availabilityStatus: [''],
    availabilityActive: [true],
    showPhonePublicly: [true],
    showWhatsApp: [true],
    profilePhotoUrl: [''],
    seoTitle: [''],
    seoDescription: [''],
    ogImageUrl: ['']
  });

  ngOnInit(): void {
    this.seo.updatePageMeta({ title: 'Website Settings | Admin', description: '', noIndex: true });
    void this.load();
  }

  async load(): Promise<void> {
    const s = await this.adminData.getWebsiteSettings();
    this.currentResume = {
      resumeUrl: s.resumeUrl,
      resumeFileName: s.resumeFileName,
      resumeUpdatedAt: s.resumeUpdatedAt
    };
    this.form.patchValue({
      displayName: s.displayName,
      headline: s.headline,
      tagline: s.tagline,
      shortIntro: s.shortIntro,
      aboutText: s.aboutParagraphs.join('\n\n'),
      email: s.email,
      phone: s.phone,
      whatsappNumber: s.whatsappNumber ?? '916369042612',
      location: s.location,
      linkedinUrl: s.linkedinUrl,
      githubUrl: s.githubUrl,
      availabilityStatus: s.availabilityStatus,
      availabilityActive: s.availabilityActive,
      showPhonePublicly: s.showPhonePublicly,
      showWhatsApp: s.showWhatsApp ?? true,
      profilePhotoUrl: s.profilePhotoUrl,
      seoTitle: s.seoTitle,
      seoDescription: s.seoDescription,
      ogImageUrl: s.ogImageUrl
    });
  }

  async onUploadPhoto(event: Event): Promise<void> {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;
    try {
      const url = await this.adminData.uploadProjectImage(file, 'profile');
      this.form.controls.profilePhotoUrl.setValue(url);
      this.feedback.set('Profile photo uploaded.');
    } catch (err: unknown) {
      this.errorMsg.set((err as Error).message);
    }
  }

  async save(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.saving.set(true);
    this.feedback.set(null);
    this.errorMsg.set(null);
    const v = this.form.getRawValue();
    try {
      await this.adminData.saveWebsiteSettings({
        displayName: v.displayName.trim(),
        headline: v.headline.trim(),
        tagline: v.tagline.trim(),
        shortIntro: v.shortIntro.trim(),
        aboutParagraphs: v.aboutText.split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean),
        email: v.email.trim(),
        phone: v.phone.trim(),
        showPhonePublicly: v.showPhonePublicly,
        whatsappNumber: v.whatsappNumber.trim(),
        showWhatsApp: v.showWhatsApp,
        location: v.location.trim(),
        linkedinUrl: v.linkedinUrl.trim(),
        githubUrl: v.githubUrl.trim(),
        profilePhotoUrl: v.profilePhotoUrl.trim(),
        availabilityStatus: v.availabilityStatus.trim(),
        availabilityActive: v.availabilityActive,
        seoTitle: v.seoTitle.trim(),
        seoDescription: v.seoDescription.trim(),
        ogImageUrl: v.ogImageUrl.trim(),
        resumeUrl: this.currentResume.resumeUrl,
        resumeFileName: this.currentResume.resumeFileName,
        resumeUpdatedAt: this.currentResume.resumeUpdatedAt
      });
      this.feedback.set('Website settings saved to Firestore.');
    } catch {
      this.errorMsg.set('Failed to save website settings.');
    } finally {
      this.saving.set(false);
    }
  }
}
