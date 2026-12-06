import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ProjectItem } from '../../core/models/portfolio.model';
import { AdminDataService } from '../../core/services/admin-data.service';
import { SeoService } from '../../core/services/seo.service';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog.component';
import { IconComponent } from '../../shared/components/icon.component';

@Component({
  selector: 'app-admin-projects',
  standalone: true,
  imports: [ReactiveFormsModule, IconComponent, ConfirmDialogComponent],
  template: `
    <div class="admin-page">
      <div class="page-head">
        <div>
          <h1>Project Management</h1>
          <p>Create, update, reorder, publish, and upload thumbnails for portfolio projects.</p>
        </div>
        <button type="button" class="btn btn-primary btn-sm" (click)="startNew()">
          <app-icon name="plus" [size]="16" /> New Project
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
            <h2>{{ editingId() ? 'Edit Project' : 'Create Project' }}</h2>
            <button type="button" class="btn btn-ghost btn-sm" (click)="cancelEdit()">Cancel</button>
          </div>

          <div class="grid-2">
            <div class="form-group">
              <label class="form-label">Title *</label>
              <input class="form-control" formControlName="title" />
            </div>
            <div class="form-group">
              <label class="form-label">URL Slug *</label>
              <input class="form-control mono" formControlName="slug" />
            </div>
            <div class="form-group">
              <label class="form-label">Category *</label>
              <input class="form-control" formControlName="category" />
            </div>
            <div class="form-group">
              <label class="form-label">Display Order</label>
              <input type="number" class="form-control" formControlName="displayOrder" />
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">Short Description *</label>
            <textarea rows="2" class="form-control" formControlName="shortDescription"></textarea>
          </div>

          <div class="form-group">
            <label class="form-label">Detailed Overview *</label>
            <textarea rows="3" class="form-control" formControlName="overview"></textarea>
          </div>

          <div class="grid-2">
            <div class="form-group">
              <label class="form-label">Business Problem</label>
              <textarea rows="2" class="form-control" formControlName="businessProblem"></textarea>
            </div>
            <div class="form-group">
              <label class="form-label">Business Impact</label>
              <textarea rows="2" class="form-control" formControlName="businessImpact"></textarea>
            </div>
          </div>

          <div class="grid-2">
            <div class="form-group">
              <label class="form-label">Technologies (comma-separated)</label>
              <input class="form-control" formControlName="technologiesText" placeholder="SQL Server 2019, T-SQL, C#, Dapper" />
            </div>
            <div class="form-group">
              <label class="form-label">Thumbnail Image</label>
              <div class="upload-row">
                <input class="form-control" formControlName="thumbnailUrl" placeholder="Uploaded URL or leave blank" />
                <label class="btn btn-secondary btn-sm">
                  Upload
                  <input type="file" accept="image/*" hidden (change)="onUploadThumbnail($event)" />
                </label>
              </div>
            </div>
          </div>

          <div class="grid-2">
            <div class="form-group">
              <label class="form-label">Responsibilities (one per line)</label>
              <textarea rows="4" class="form-control" formControlName="responsibilitiesText"></textarea>
            </div>
            <div class="form-group">
              <label class="form-label">Technical Details (one per line)</label>
              <textarea rows="4" class="form-control" formControlName="technicalDetailsText"></textarea>
            </div>
            <div class="form-group">
              <label class="form-label">Challenges (one per line)</label>
              <textarea rows="3" class="form-control" formControlName="challengesText"></textarea>
            </div>
            <div class="form-group">
              <label class="form-label">Solutions (one per line)</label>
              <textarea rows="3" class="form-control" formControlName="solutionsText"></textarea>
            </div>
          </div>

          <div class="toggles">
            <label class="check-label">
              <input type="checkbox" formControlName="featured" /> Featured on Home Page
            </label>
            <label class="check-label">
              <input type="checkbox" formControlName="published" /> Published Publicly
            </label>
          </div>

          <div class="editor-actions">
            <button type="submit" class="btn btn-primary" [disabled]="saving()">
              {{ saving() ? 'Saving...' : 'Save Project' }}
            </button>
          </div>
        </form>
      }

      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Order</th>
              <th>Project</th>
              <th>Category</th>
              <th>Featured</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            @if (projects().length === 0) {
              <tr>
                <td colspan="6" style="text-align: center; color: var(--text-muted);">
                  No projects found in Firestore. Use the Seed button on Overview or create one above.
                </td>
              </tr>
            } @else {
              @for (p of projects(); track p.id) {
                <tr>
                  <td class="mono">{{ p.displayOrder }}</td>
                  <td>
                    <strong>{{ p.title }}</strong>
                    <div class="mono" style="font-size: 0.72rem; color: var(--text-muted);">/projects/{{ p.slug }}</div>
                  </td>
                  <td>{{ p.category }}</td>
                  <td>{{ p.featured ? 'Yes' : 'No' }}</td>
                  <td>
                    <button type="button" class="btn btn-ghost btn-sm" (click)="togglePublish(p)">
                      {{ p.published ? 'Published' : 'Draft' }}
                    </button>
                  </td>
                  <td>
                    <div class="row-actions">
                      <button type="button" class="btn btn-secondary btn-sm" (click)="edit(p)">
                        <app-icon name="edit" [size]="14" /> Edit
                      </button>
                      <button type="button" class="btn btn-danger btn-sm" (click)="pendingDelete.set(p)">
                        <app-icon name="trash" [size]="14" />
                      </button>
                    </div>
                  </td>
                </tr>
              }
            }
          </tbody>
        </table>
      </div>
    </div>

    <app-confirm-dialog
      [open]="pendingDelete() !== null"
      title="Delete Project"
      [message]="'Delete ' + (pendingDelete()?.title ?? '') + ' permanently?'"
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
      .upload-row { display: flex; gap: var(--space-2); align-items: center; }
      .toggles { display: flex; flex-wrap: wrap; gap: var(--space-5); }
      .check-label { display: inline-flex; align-items: center; gap: 0.45rem; font-size: var(--text-sm); cursor: pointer; }
      .row-actions { display: flex; gap: var(--space-2); }
    `
  ]
})
export class AdminProjectsComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly adminData = inject(AdminDataService);
  private readonly seo = inject(SeoService);

  readonly projects = signal<ProjectItem[]>([]);
  readonly editing = signal(false);
  readonly editingId = signal<string | null>(null);
  readonly saving = signal(false);
  readonly feedback = signal<string | null>(null);
  readonly errorMsg = signal<string | null>(null);
  readonly pendingDelete = signal<ProjectItem | null>(null);

  private existingProject: ProjectItem | null = null;

  readonly form = this.fb.nonNullable.group({
    title: ['', Validators.required],
    slug: ['', Validators.required],
    category: ['', Validators.required],
    displayOrder: [1],
    shortDescription: ['', Validators.required],
    overview: ['', Validators.required],
    businessProblem: [''],
    businessImpact: [''],
    technologiesText: [''],
    thumbnailUrl: [''],
    responsibilitiesText: [''],
    technicalDetailsText: [''],
    challengesText: [''],
    solutionsText: [''],
    featured: [true],
    published: [true]
  });

  ngOnInit(): void {
    this.seo.updatePageMeta({ title: 'Manage Projects | Admin', description: '', noIndex: true });
    void this.load();
  }

  async load(): Promise<void> {
    try {
      this.projects.set(await this.adminData.listAllProjects());
    } catch {
      this.errorMsg.set('Unable to load projects. Check Firestore rules and authentication.');
    }
  }

  startNew(): void {
    this.existingProject = null;
    this.editingId.set(null);
    this.form.reset({
      title: '',
      slug: '',
      category: 'Enterprise Application',
      displayOrder: this.projects().length + 1,
      shortDescription: '',
      overview: '',
      businessProblem: '',
      businessImpact: '',
      technologiesText: '',
      thumbnailUrl: '',
      responsibilitiesText: '',
      technicalDetailsText: '',
      challengesText: '',
      solutionsText: '',
      featured: false,
      published: true
    });
    this.editing.set(true);
  }

  edit(p: ProjectItem): void {
    this.existingProject = p;
    this.editingId.set(p.id);
    this.form.patchValue({
      title: p.title,
      slug: p.slug,
      category: p.category,
      displayOrder: p.displayOrder,
      shortDescription: p.shortDescription,
      overview: p.overview,
      businessProblem: p.businessProblem,
      businessImpact: p.businessImpact,
      technologiesText: p.technologies.join(', '),
      thumbnailUrl: p.thumbnailUrl ?? '',
      responsibilitiesText: p.responsibilities.join('\n'),
      technicalDetailsText: p.technicalDetails.join('\n'),
      challengesText: p.challenges.join('\n'),
      solutionsText: p.solutions.join('\n'),
      featured: p.featured,
      published: p.published
    });
    this.editing.set(true);
  }

  cancelEdit(): void {
    this.editing.set(false);
    this.editingId.set(null);
  }

  async onUploadThumbnail(event: Event): Promise<void> {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;
    try {
      const url = await this.adminData.uploadProjectImage(file, 'projects');
      this.form.controls.thumbnailUrl.setValue(url);
      this.feedback.set('Thumbnail uploaded to Firebase Storage.');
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
    this.errorMsg.set(null);
    const v = this.form.getRawValue();
    const splitLines = (txt: string) => txt.split('\n').map((s) => s.trim()).filter(Boolean);
    const splitCsv = (txt: string) => txt.split(',').map((s) => s.trim()).filter(Boolean);

    try {
      const normalizedSlug = (v.slug.trim() || v.title.trim())
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, '-')
        .replace(/^-+|-+$/g, '');

      await this.adminData.saveProject({
        id: this.editingId() ?? undefined,
        title: v.title.trim(),
        slug: normalizedSlug || 'project',
        category: v.category.trim(),
        displayOrder: Number(v.displayOrder) || 1,
        shortDescription: v.shortDescription.trim(),
        overview: v.overview.trim(),
        businessProblem: v.businessProblem.trim(),
        businessImpact: v.businessImpact.trim(),
        technologies: splitCsv(v.technologiesText),
        thumbnailUrl: v.thumbnailUrl.trim() || undefined,
        responsibilities: splitLines(v.responsibilitiesText),
        technicalDetails: splitLines(v.technicalDetailsText),
        challenges: splitLines(v.challengesText),
        solutions: splitLines(v.solutionsText),
        objectives: this.existingProject?.objectives ?? [],
        businessFunctionality: this.existingProject?.businessFunctionality ?? [],
        databaseDesignAndIntegration: this.existingProject?.databaseDesignAndIntegration ?? [],
        outcomes: this.existingProject?.outcomes ?? [],
        confidentialityNotice:
          this.existingProject?.confidentialityNotice ??
          'Architectural overview only. Proprietary source code and client data are omitted.',
        metricComparison: this.existingProject?.metricComparison,
        createdAt: this.existingProject?.createdAt,
        featured: v.featured,
        published: v.published
      });
      this.feedback.set('Project saved successfully.');
      this.editing.set(false);
      await this.load();
    } catch {
      this.errorMsg.set('Failed to save project.');
    } finally {
      this.saving.set(false);
    }
  }

  async togglePublish(p: ProjectItem): Promise<void> {
    await this.adminData.saveProject({ ...p, published: !p.published });
    await this.load();
  }

  async confirmDelete(): Promise<void> {
    const target = this.pendingDelete();
    if (!target) return;
    await this.adminData.deleteProject(target.id);
    this.pendingDelete.set(null);
    this.feedback.set(`Deleted "${target.title}".`);
    await this.load();
  }
}
