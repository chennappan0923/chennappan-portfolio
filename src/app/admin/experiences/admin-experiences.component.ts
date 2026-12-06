import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ExperienceRecord } from '../../core/models/portfolio.model';
import { AdminDataService } from '../../core/services/admin-data.service';
import { SeoService } from '../../core/services/seo.service';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog.component';
import { IconComponent } from '../../shared/components/icon.component';

@Component({
  selector: 'app-admin-experiences',
  standalone: true,
  imports: [ReactiveFormsModule, IconComponent, ConfirmDialogComponent],
  template: `
    <div class="admin-page">
      <div class="page-head">
        <div>
          <h1>Experience Management</h1>
          <p>Manage employment timeline records, technical responsibilities, and stack tags.</p>
        </div>
        <button type="button" class="btn btn-primary btn-sm" (click)="startNew()">
          <app-icon name="plus" [size]="16" /> Add Experience
        </button>
      </div>

      @if (feedback()) {
        <div class="alert alert-success">{{ feedback() }}</div>
      }
      @if (errorMsg()) {
        <div class="alert alert-danger">{{ errorMsg() }}</div>
      }

      @if (editing()) {
        <form [formGroup]="form" (ngSubmit)="save()" class="card editor-card">
          <div class="editor-head">
            <h2>{{ editingId() ? 'Edit Experience' : 'Add Experience' }}</h2>
            <button type="button" class="btn btn-ghost btn-sm" (click)="editing.set(false)">Cancel</button>
          </div>

          <div class="grid-2">
            <div class="form-group">
              <label class="form-label">Company *</label>
              <input class="form-control" formControlName="company" />
            </div>
            <div class="form-group">
              <label class="form-label">Role *</label>
              <input class="form-control" formControlName="role" />
            </div>
            <div class="form-group">
              <label class="form-label">Period *</label>
              <input class="form-control" formControlName="period" placeholder="2024 – Present" />
            </div>
            <div class="form-group">
              <label class="form-label">Location *</label>
              <input class="form-control" formControlName="location" />
            </div>
          </div>

          <div class="grid-2">
            <div class="form-group">
              <label class="form-label">Company Description</label>
              <input class="form-control" formControlName="companyDescription" />
            </div>
            <div class="form-group">
              <label class="form-label">Project Environment</label>
              <input class="form-control" formControlName="projectEnvironment" />
            </div>
          </div>

          <div class="grid-2">
            <div class="form-group">
              <label class="form-label">Technologies (comma-separated)</label>
              <input class="form-control" formControlName="technologiesText" />
            </div>
            <div class="form-group">
              <label class="form-label">Display Order</label>
              <input type="number" class="form-control" formControlName="displayOrder" />
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">Responsibilities (one per line)</label>
            <textarea rows="5" class="form-control" formControlName="responsibilitiesText"></textarea>
          </div>

          <label class="check-label">
            <input type="checkbox" formControlName="published" /> Published Publicly
          </label>

          <div>
            <button type="submit" class="btn btn-primary" [disabled]="saving()">
              {{ saving() ? 'Saving...' : 'Save Record' }}
            </button>
          </div>
        </form>
      }

      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Order</th>
              <th>Company</th>
              <th>Role</th>
              <th>Period</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            @for (exp of items(); track exp.id) {
              <tr>
                <td class="mono">{{ exp.displayOrder }}</td>
                <td><strong>{{ exp.company }}</strong></td>
                <td>{{ exp.role }}</td>
                <td>{{ exp.period }}</td>
                <td>
                  <button type="button" class="btn btn-ghost btn-sm" (click)="togglePublish(exp)">
                    {{ exp.published ? 'Published' : 'Hidden' }}
                  </button>
                </td>
                <td>
                  <div class="row-actions">
                    <button type="button" class="btn btn-secondary btn-sm" (click)="edit(exp)">
                      <app-icon name="edit" [size]="14" /> Edit
                    </button>
                    <button type="button" class="btn btn-danger btn-sm" (click)="pendingDelete.set(exp)">
                      <app-icon name="trash" [size]="14" />
                    </button>
                  </div>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>

    <app-confirm-dialog
      [open]="pendingDelete() !== null"
      title="Delete Experience"
      [message]="'Delete experience record at ' + (pendingDelete()?.company ?? '') + '?'"
      (confirmed)="confirmDelete()"
      (cancelled)="pendingDelete.set(null)"
    />
  `,
  styles: [
    `
      .admin-page { display: flex; flex-direction: column; gap: var(--space-5); }
      .page-head { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: var(--space-4); }
      .page-head h1 { margin: 0; font-size: var(--text-2xl); }
      .page-head p { margin: var(--space-1) 0 0; font-size: var(--text-sm); color: var(--text-secondary); }
      .editor-card { display: flex; flex-direction: column; gap: var(--space-4); }
      .editor-head { display: flex; justify-content: space-between; align-items: center; }
      .editor-head h2 { margin: 0; font-size: var(--text-lg); }
      .check-label { display: inline-flex; align-items: center; gap: 0.45rem; font-size: var(--text-sm); }
      .row-actions { display: flex; gap: var(--space-2); }
    `
  ]
})
export class AdminExperiencesComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly adminData = inject(AdminDataService);
  private readonly seo = inject(SeoService);

  readonly items = signal<ExperienceRecord[]>([]);
  readonly editing = signal(false);
  readonly editingId = signal<string | null>(null);
  readonly saving = signal(false);
  readonly feedback = signal<string | null>(null);
  readonly errorMsg = signal<string | null>(null);
  readonly pendingDelete = signal<ExperienceRecord | null>(null);

  readonly form = this.fb.nonNullable.group({
    company: ['', Validators.required],
    role: ['', Validators.required],
    period: ['', Validators.required],
    location: ['Chennai, India', Validators.required],
    companyDescription: [''],
    projectEnvironment: [''],
    technologiesText: [''],
    responsibilitiesText: [''],
    displayOrder: [1],
    published: [true]
  });

  ngOnInit(): void {
    this.seo.updatePageMeta({ title: 'Manage Experience | Admin', description: '', noIndex: true });
    void this.load();
  }

  async load(): Promise<void> {
    try {
      this.items.set(await this.adminData.listAllExperiences());
    } catch {
      this.items.set([]);
    }
  }

  startNew(): void {
    this.editingId.set(null);
    this.form.reset({
      company: '',
      role: '',
      period: '',
      location: 'Chennai, India',
      companyDescription: '',
      projectEnvironment: '',
      technologiesText: '',
      responsibilitiesText: '',
      displayOrder: this.items().length + 1,
      published: true
    });
    this.editing.set(true);
  }

  edit(exp: ExperienceRecord): void {
    this.editingId.set(exp.id);
    this.form.patchValue({
      company: exp.company,
      role: exp.role,
      period: exp.period,
      location: exp.location,
      companyDescription: exp.companyDescription,
      projectEnvironment: exp.projectEnvironment,
      technologiesText: exp.technologies.join(', '),
      responsibilitiesText: exp.responsibilities.join('\n'),
      displayOrder: exp.displayOrder,
      published: exp.published
    });
    this.editing.set(true);
  }

  async save(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.saving.set(true);
    this.errorMsg.set(null);
    const v = this.form.getRawValue();
    try {
      await this.adminData.saveExperience({
        id: this.editingId() ?? undefined,
        company: v.company.trim(),
        role: v.role.trim(),
        period: v.period.trim(),
        location: v.location.trim(),
        companyDescription: v.companyDescription.trim(),
        projectEnvironment: v.projectEnvironment.trim(),
        technologies: v.technologiesText.split(',').map((s) => s.trim()).filter(Boolean),
        responsibilities: v.responsibilitiesText.split('\n').map((s) => s.trim()).filter(Boolean),
        displayOrder: Number(v.displayOrder) || 1,
        published: v.published
      });
      this.feedback.set('Experience record saved.');
      this.editing.set(false);
      await this.load();
    } catch {
      this.errorMsg.set('Failed to save experience record. Verify admin permissions and network connection.');
    } finally {
      this.saving.set(false);
    }
  }

  async togglePublish(exp: ExperienceRecord): Promise<void> {
    await this.adminData.saveExperience({ ...exp, published: !exp.published });
    await this.load();
  }

  async confirmDelete(): Promise<void> {
    const target = this.pendingDelete();
    if (!target) return;
    await this.adminData.deleteExperience(target.id);
    this.pendingDelete.set(null);
    await this.load();
  }
}
