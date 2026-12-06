import { DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { ContactMessageRecord, EnquiryStatus } from '../../core/models/contact.model';
import { AdminDataService } from '../../core/services/admin-data.service';
import { SeoService } from '../../core/services/seo.service';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog.component';
import { IconComponent } from '../../shared/components/icon.component';

@Component({
  selector: 'app-admin-messages',
  standalone: true,
  imports: [DatePipe, IconComponent, ConfirmDialogComponent],
  template: `
    <div class="admin-page">
      <div class="page-head">
        <div>
          <h1>Contact Enquiries</h1>
          <p>Private recruitment and contact messages submitted through the public enquiry form.</p>
        </div>
        <button type="button" class="btn btn-secondary btn-sm" (click)="load()">
          <app-icon name="refresh" [size]="15" /> Refresh
        </button>
      </div>

      <div class="card filter-bar">
        <input
          type="search"
          class="form-control"
          placeholder="Search by sender, email, company, or subject..."
          [value]="searchTerm()"
          (input)="searchTerm.set($any($event.target).value)"
        />
        <select class="form-control" [value]="statusFilter()" (change)="onStatusFilter($event)">
          <option value="all">All Statuses</option>
          <option value="new">New</option>
          <option value="read">Read</option>
          <option value="replied">Replied</option>
          <option value="archived">Archived</option>
        </select>
      </div>

      @if (filteredMessages().length === 0) {
        <div class="empty-state">
          <p>No contact enquiries found.</p>
        </div>
      } @else {
        <div class="msg-list">
          @for (m of filteredMessages(); track m.id) {
            <article class="card msg-card">
              <div class="msg-top">
                <div>
                  <h3>{{ m.subject }}</h3>
                  <p class="sender">
                    <strong>{{ m.name }}</strong> &lt;{{ m.email }}&gt;
                    @if (m.company) {
                      <span>&bull; {{ m.company }}</span>
                    }
                  </p>
                </div>
                <div class="msg-controls">
                  <span class="mono date-str">{{ m.createdAt | date: 'medium' }}</span>
                  <select class="form-control status-select" [value]="m.status" (change)="changeStatus(m, $any($event.target).value)">
                    <option value="new">New</option>
                    <option value="read">Read</option>
                    <option value="replied">Replied</option>
                    <option value="archived">Archived</option>
                  </select>
                  <button type="button" class="btn btn-danger btn-sm" (click)="pendingDelete.set(m)" aria-label="Delete message">
                    <app-icon name="trash" [size]="14" />
                  </button>
                </div>
              </div>
              <p class="msg-body">{{ m.message }}</p>
            </article>
          }
        </div>
      }
    </div>

    <app-confirm-dialog
      [open]="pendingDelete() !== null"
      title="Delete Enquiry"
      [message]="'Delete message from ' + (pendingDelete()?.name ?? '') + '?'"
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
      .filter-bar { display: grid; grid-template-columns: 2fr 1fr; gap: var(--space-3); padding: var(--space-4); }
      .msg-list { display: flex; flex-direction: column; gap: var(--space-4); }
      .msg-card { display: flex; flex-direction: column; gap: var(--space-3); }
      .msg-top { display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: var(--space-3); }
      .msg-top h3 { margin: 0; font-size: var(--text-lg); }
      .sender { margin: var(--space-1) 0 0; font-size: var(--text-sm); color: var(--text-secondary); }
      .msg-controls { display: flex; align-items: center; flex-wrap: wrap; gap: var(--space-2); }
      .date-str { font-size: var(--text-xs); color: var(--text-muted); }
      .status-select { width: auto; padding: 0.35rem 0.65rem; font-size: var(--text-xs); }
      .msg-body { margin: 0; white-space: pre-wrap; font-size: var(--text-sm); color: var(--text-secondary); background: var(--bg-secondary); padding: var(--space-4); border-radius: var(--radius-md); }
      @media (max-width: 700px) { .filter-bar { grid-template-columns: 1fr; } }
    `
  ]
})
export class AdminMessagesComponent implements OnInit {
  private readonly adminData = inject(AdminDataService);
  private readonly seo = inject(SeoService);

  readonly messages = signal<ContactMessageRecord[]>([]);
  readonly statusFilter = signal<EnquiryStatus | 'all'>('all');
  readonly searchTerm = signal<string>('');
  readonly pendingDelete = signal<ContactMessageRecord | null>(null);

  readonly filteredMessages = computed(() => {
    const q = this.searchTerm().trim().toLowerCase();
    return this.messages().filter(
      (m) =>
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        m.company.toLowerCase().includes(q) ||
        m.subject.toLowerCase().includes(q)
    );
  });

  ngOnInit(): void {
    this.seo.updatePageMeta({ title: 'Contact Enquiries | Admin', description: '', noIndex: true });
    void this.load();
  }

  async load(): Promise<void> {
    try {
      this.messages.set(await this.adminData.listContactMessages(this.statusFilter()));
    } catch {
      this.messages.set([]);
    }
  }

  onStatusFilter(event: Event): void {
    this.statusFilter.set((event.target as HTMLSelectElement).value as EnquiryStatus | 'all');
    void this.load();
  }

  async changeStatus(msg: ContactMessageRecord, status: EnquiryStatus): Promise<void> {
    await this.adminData.updateMessageStatus(msg.id, status);
    await this.load();
  }

  async confirmDelete(): Promise<void> {
    const target = this.pendingDelete();
    if (!target) return;
    await this.adminData.deleteContactMessage(target.id);
    this.pendingDelete.set(null);
    await this.load();
  }
}
