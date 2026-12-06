import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { SKILL_CATEGORIES } from '../../core/data/initial-portfolio.data';
import { SkillCategory, SkillItem } from '../../core/models/portfolio.model';
import { AdminDataService } from '../../core/services/admin-data.service';
import { SeoService } from '../../core/services/seo.service';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog.component';
import { IconComponent } from '../../shared/components/icon.component';

@Component({
  selector: 'app-admin-skills',
  standalone: true,
  imports: [ReactiveFormsModule, IconComponent, ConfirmDialogComponent],
  template: `
    <div class="admin-page">
      <div class="page-head">
        <div>
          <h1>Skills Management</h1>
          <p>Organize verified technical skills by domain, display order, and primary status (no arbitrary percentage ratings).</p>
        </div>
      </div>

      @if (feedback()) {
        <div class="alert alert-success">{{ feedback() }}</div>
      }
      @if (errorMsg()) {
        <div class="alert alert-danger">{{ errorMsg() }}</div>
      }

      <form [formGroup]="form" (ngSubmit)="save()" class="card skill-form">
        <div class="grid-4">
          <div class="form-group">
            <label class="form-label">Skill Name *</label>
            <input class="form-control" formControlName="name" placeholder="e.g. Microsoft SQL Server 2019" />
          </div>
          <div class="form-group">
            <label class="form-label">Category *</label>
            <select class="form-control" formControlName="category">
              @for (cat of categories; track cat) {
                <option [value]="cat">{{ cat }}</option>
              }
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Display Order</label>
            <input type="number" class="form-control" formControlName="displayOrder" />
          </div>
          <div class="form-group flags-col">
            <label class="check-label"><input type="checkbox" formControlName="isPrimary" /> Primary Skill</label>
            <label class="check-label"><input type="checkbox" formControlName="published" /> Published</label>
          </div>
        </div>
        <div class="form-actions">
          <button type="submit" class="btn btn-primary btn-sm" [disabled]="saving()">
            {{ editingId() ? 'Update Skill' : 'Add Skill' }}
          </button>
          @if (editingId()) {
            <button type="button" class="btn btn-ghost btn-sm" (click)="resetForm()">Cancel Edit</button>
          }
        </div>
      </form>

      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Order</th>
              <th>Skill</th>
              <th>Category</th>
              <th>Primary</th>
              <th>Published</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            @for (sk of skills(); track sk.id) {
              <tr>
                <td class="mono">{{ sk.displayOrder }}</td>
                <td><strong>{{ sk.name }}</strong></td>
                <td>{{ sk.category }}</td>
                <td>{{ sk.isPrimary ? 'Core' : 'Supporting' }}</td>
                <td>{{ sk.published ? 'Yes' : 'No' }}</td>
                <td>
                  <div class="row-actions">
                    <button type="button" class="btn btn-secondary btn-sm" (click)="edit(sk)">
                      <app-icon name="edit" [size]="14" />
                    </button>
                    <button type="button" class="btn btn-danger btn-sm" (click)="pendingDelete.set(sk)">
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
      title="Delete Skill"
      [message]="'Delete skill ' + (pendingDelete()?.name ?? '') + '?'"
      (confirmed)="confirmDelete()"
      (cancelled)="pendingDelete.set(null)"
    />
  `,
  styles: [
    `
      .admin-page { display: flex; flex-direction: column; gap: var(--space-5); }
      .page-head h1 { margin: 0; font-size: var(--text-2xl); }
      .page-head p { margin: var(--space-1) 0 0; font-size: var(--text-sm); color: var(--text-secondary); }
      .skill-form { display: flex; flex-direction: column; gap: var(--space-4); }
      .flags-col { justify-content: center; gap: var(--space-2); }
      .check-label { display: inline-flex; align-items: center; gap: 0.4rem; font-size: var(--text-sm); }
      .form-actions { display: flex; gap: var(--space-2); }
      .row-actions { display: flex; gap: var(--space-2); }
    `
  ]
})
export class AdminSkillsComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly adminData = inject(AdminDataService);
  private readonly seo = inject(SeoService);

  readonly categories = SKILL_CATEGORIES;
  readonly skills = signal<SkillItem[]>([]);
  readonly editingId = signal<string | null>(null);
  readonly saving = signal(false);
  readonly feedback = signal<string | null>(null);
  readonly errorMsg = signal<string | null>(null);
  readonly pendingDelete = signal<SkillItem | null>(null);

  readonly form = this.fb.nonNullable.group({
    name: ['', Validators.required],
    category: ['Database Development' as SkillCategory, Validators.required],
    displayOrder: [1],
    isPrimary: [true],
    published: [true]
  });

  ngOnInit(): void {
    this.seo.updatePageMeta({ title: 'Manage Skills | Admin', description: '', noIndex: true });
    void this.load();
  }

  async load(): Promise<void> {
    try {
      this.skills.set(await this.adminData.listAllSkills());
    } catch {
      this.skills.set([]);
    }
  }

  edit(sk: SkillItem): void {
    this.editingId.set(sk.id);
    this.form.patchValue({
      name: sk.name,
      category: sk.category,
      displayOrder: sk.displayOrder,
      isPrimary: sk.isPrimary,
      published: sk.published
    });
  }

  resetForm(): void {
    this.editingId.set(null);
    this.form.reset({
      name: '',
      category: 'Database Development',
      displayOrder: this.skills().length + 1,
      isPrimary: true,
      published: true
    });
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
      await this.adminData.saveSkill({
        id: this.editingId() ?? undefined,
        name: v.name.trim(),
        category: v.category,
        displayOrder: Number(v.displayOrder) || 1,
        isPrimary: v.isPrimary,
        published: v.published
      });
      this.feedback.set('Skill saved.');
      this.resetForm();
      await this.load();
    } catch {
      this.errorMsg.set('Failed to save skill. Verify admin permissions and network connection.');
    } finally {
      this.saving.set(false);
    }
  }

  async confirmDelete(): Promise<void> {
    const target = this.pendingDelete();
    if (!target) return;
    await this.adminData.deleteSkill(target.id);
    this.pendingDelete.set(null);
    await this.load();
  }
}
