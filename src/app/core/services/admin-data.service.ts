import { Injectable, inject } from '@angular/core';
import { onValue, ref } from 'firebase/database';
import {
  DocumentData,
  QueryDocumentSnapshot,
  collection,
  deleteDoc,
  doc,
  documentId,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  startAfter,
  updateDoc,
  where,
  writeBatch
} from 'firebase/firestore';
import { getDownloadURL, ref as storageRef, uploadBytes } from 'firebase/storage';
import {
  INITIAL_EDUCATION,
  INITIAL_EXPERIENCES,
  INITIAL_PROJECTS,
  INITIAL_SKILLS,
  INITIAL_WEBSITE_SETTINGS
} from '../data/initial-portfolio.data';
import {
  AdminNotificationRecord,
  AdminNotificationType,
  DailyAnalyticsSummary,
  LiveVisitorPresence,
  VisitorEventRecord
} from '../models/analytics.model';
import { ContactMessageRecord, EnquiryStatus } from '../models/contact.model';
import {
  EducationRecord,
  ExperienceRecord,
  ProjectItem,
  SkillItem,
  WebsiteSettings
} from '../models/portfolio.model';
import { FirebaseClientService } from './firebase-client.service';
import { PortfolioService } from './portfolio.service';

export interface PaginatedEventsResult {
  items: VisitorEventRecord[];
  lastDoc: QueryDocumentSnapshot<DocumentData> | null;
  hasMore: boolean;
}

export function stripUndefined<T extends Record<string, unknown>>(obj: T): T {
  const result: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (value !== undefined) {
      result[key] = value;
    }
  }
  return result as T;
}

@Injectable({ providedIn: 'root' })
export class AdminDataService {
  private readonly fb = inject(FirebaseClientService);
  private readonly portfolio = inject(PortfolioService);

  // --- Website Settings ---
  async getWebsiteSettings(): Promise<WebsiteSettings> {
    const snap = await getDoc(doc(this.fb.firestore, 'websiteSettings', 'main'));
    if (!snap.exists()) {
      return INITIAL_WEBSITE_SETTINGS;
    }
    return { ...INITIAL_WEBSITE_SETTINGS, ...(snap.data() as Partial<WebsiteSettings>) };
  }

  async saveWebsiteSettings(settings: WebsiteSettings): Promise<void> {
    await setDoc(
      doc(this.fb.firestore, 'websiteSettings', 'main'),
      stripUndefined({
        ...settings,
        updatedAt: serverTimestamp()
      }),
      { merge: true }
    );
    this.portfolio.invalidateCache();
  }

  // --- Projects CRUD ---
  async listAllProjects(): Promise<ProjectItem[]> {
    const snap = await getDocs(
      query(collection(this.fb.firestore, 'projects'), orderBy('displayOrder', 'asc'))
    );
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ProjectItem, 'id'>) }));
  }

  async saveProject(project: Omit<ProjectItem, 'id'> & { id?: string }): Promise<string> {
    const id = project.id?.trim() || doc(collection(this.fb.firestore, 'projects')).id;
    const { id: _unused, ...payload } = project;
    await setDoc(
      doc(this.fb.firestore, 'projects', id),
      stripUndefined({
        ...payload,
        updatedAt: serverTimestamp(),
        createdAt: payload.createdAt ?? serverTimestamp()
      }),
      { merge: true }
    );
    this.portfolio.invalidateCache();
    return id;
  }

  async deleteProject(id: string): Promise<void> {
    await deleteDoc(doc(this.fb.firestore, 'projects', id));
    this.portfolio.invalidateCache();
  }

  // --- Experiences CRUD ---
  async listAllExperiences(): Promise<ExperienceRecord[]> {
    const snap = await getDocs(
      query(collection(this.fb.firestore, 'experiences'), orderBy('displayOrder', 'asc'))
    );
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ExperienceRecord, 'id'>) }));
  }

  async saveExperience(exp: Omit<ExperienceRecord, 'id'> & { id?: string }): Promise<string> {
    const id = exp.id?.trim() || doc(collection(this.fb.firestore, 'experiences')).id;
    const { id: _unused, ...payload } = exp;
    await setDoc(
      doc(this.fb.firestore, 'experiences', id),
      stripUndefined({ ...payload, updatedAt: serverTimestamp() }),
      { merge: true }
    );
    this.portfolio.invalidateCache();
    return id;
  }

  async deleteExperience(id: string): Promise<void> {
    await deleteDoc(doc(this.fb.firestore, 'experiences', id));
    this.portfolio.invalidateCache();
  }

  // --- Skills CRUD ---
  async listAllSkills(): Promise<SkillItem[]> {
    const snap = await getDocs(
      query(collection(this.fb.firestore, 'skills'), orderBy('displayOrder', 'asc'))
    );
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<SkillItem, 'id'>) }));
  }

  async saveSkill(skill: Omit<SkillItem, 'id'> & { id?: string }): Promise<string> {
    const id = skill.id?.trim() || doc(collection(this.fb.firestore, 'skills')).id;
    const { id: _unused, ...payload } = skill;
    await setDoc(doc(this.fb.firestore, 'skills', id), stripUndefined(payload), { merge: true });
    this.portfolio.invalidateCache();
    return id;
  }

  async deleteSkill(id: string): Promise<void> {
    await deleteDoc(doc(this.fb.firestore, 'skills', id));
    this.portfolio.invalidateCache();
  }

  // --- Education ---
  async listAllEducation(): Promise<EducationRecord[]> {
    const snap = await getDocs(
      query(collection(this.fb.firestore, 'education'), orderBy('displayOrder', 'asc'))
    );
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<EducationRecord, 'id'>) }));
  }

  // --- Contact Messages ---
  async listContactMessages(statusFilter?: EnquiryStatus | 'all'): Promise<ContactMessageRecord[]> {
    const col = collection(this.fb.firestore, 'contactMessages');
    let snap;
    try {
      const q =
        statusFilter && statusFilter !== 'all'
          ? query(col, where('status', '==', statusFilter), orderBy('createdAt', 'desc'), limit(100))
          : query(col, orderBy('createdAt', 'desc'), limit(100));
      snap = await getDocs(q);
    } catch {
      // Fallback if composite index (status + createdAt) is not deployed yet
      snap = await getDocs(query(col, orderBy('createdAt', 'desc'), limit(100)));
    }

    const mapped = snap.docs.map((d) => {
      const data = d.data();
      const createdAt =
        data['createdAt']?.toDate?.()?.toISOString?.() ?? String(data['createdAt'] ?? '');
      return {
        id: d.id,
        name: String(data['name'] ?? ''),
        email: String(data['email'] ?? ''),
        company: String(data['company'] ?? ''),
        subject: String(data['subject'] ?? ''),
        message: String(data['message'] ?? ''),
        status: (data['status'] as EnquiryStatus) ?? 'new',
        createdAt
      };
    });

    return statusFilter && statusFilter !== 'all'
      ? mapped.filter((m) => m.status === statusFilter)
      : mapped;
  }

  async updateMessageStatus(id: string, status: EnquiryStatus): Promise<void> {
    await updateDoc(doc(this.fb.firestore, 'contactMessages', id), {
      status,
      updatedAt: serverTimestamp()
    });
  }

  async deleteContactMessage(id: string): Promise<void> {
    await deleteDoc(doc(this.fb.firestore, 'contactMessages', id));
  }

  // --- Storage Uploads (Resume & Thumbnails) ---
  async uploadResumePdf(file: File): Promise<{ url: string; fileName: string }> {
    if (file.type !== 'application/pdf') {
      throw new Error('Only PDF files are allowed for resumes.');
    }
    if (file.size > 5 * 1024 * 1024) {
      throw new Error('Resume file size must be 5 MB or less.');
    }
    const cleanName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const fileRef = storageRef(this.fb.storage, `public/resume/${Date.now()}_${cleanName}`);
    await uploadBytes(fileRef, file, { contentType: 'application/pdf' });
    const url = await getDownloadURL(fileRef);

    await setDoc(
      doc(this.fb.firestore, 'websiteSettings', 'main'),
      {
        resumeUrl: url,
        resumeFileName: cleanName,
        resumeUpdatedAt: new Date().toISOString(),
        updatedAt: serverTimestamp()
      },
      { merge: true }
    );

    return { url, fileName: cleanName };
  }

  async uploadProjectImage(file: File, folder = 'projects'): Promise<string> {
    if (!['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml'].includes(file.type)) {
      throw new Error('Only PNG, JPEG, WebP, or SVG images are allowed.');
    }
    if (file.size > 2 * 1024 * 1024) {
      throw new Error('Image size must be 2 MB or less.');
    }
    const cleanName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const fileRef = storageRef(this.fb.storage, `public/${folder}/${Date.now()}_${cleanName}`);
    await uploadBytes(fileRef, file, { contentType: file.type });
    return getDownloadURL(fileRef);
  }

  // --- Aggregated Analytics Queries (bounded by date range) ---
  async getDailyAnalyticsRange(
    startDate: string,
    endDate: string
  ): Promise<DailyAnalyticsSummary[]> {
    const q = query(
      collection(this.fb.firestore, 'analyticsDaily'),
      where(documentId(), '>=', startDate),
      where(documentId(), '<=', endDate),
      orderBy(documentId(), 'asc')
    );

    const snap = await getDocs(q);
    if (!snap.empty) {
      return snap.docs.map((d) => {
        const raw = d.data();
        return {
          date: d.id,
          pageViews: Number(raw['pageViews'] ?? 0),
          totalVisits: Number(raw['totalVisits'] ?? 0),
          uniqueVisitors: Number(raw['uniqueVisitors'] ?? 0),
          returningVisitors: Number(raw['returningVisitors'] ?? 0),
          resumeDownloads: Number(raw['resumeDownloads'] ?? 0),
          contactEnquiries: Number(raw['contactEnquiries'] ?? 0),
          totalEngagementSeconds: Number(raw['totalEngagementSeconds'] ?? 0),
          sessionCount: Number(raw['sessionCount'] ?? 0),
          pageCounts: (raw['pageCounts'] as Record<string, number>) ?? {},
          projectViews: (raw['projectViews'] as Record<string, number>) ?? {},
          deviceCounts: (raw['deviceCounts'] as Record<string, number>) ?? {},
          browserCounts: (raw['browserCounts'] as Record<string, number>) ?? {},
          sourceCounts: (raw['sourceCounts'] as Record<string, number>) ?? {},
          countryCounts: (raw['countryCounts'] as Record<string, number>) ?? {}
        };
      });
    }

    // Fallback aggregation from bounded visitorEvents when Cloud Functions (analyticsDaily) are not deployed
    return this.aggregateFromRecentVisitorEvents(startDate, endDate);
  }

  private async aggregateFromRecentVisitorEvents(
    startDate: string,
    endDate: string
  ): Promise<DailyAnalyticsSummary[]> {
    const startMs = new Date(`${startDate}T00:00:00.000Z`).getTime();
    const endMs = new Date(`${endDate}T23:59:59.999Z`).getTime();

    const evSnap = await getDocs(
      query(
        collection(this.fb.firestore, 'visitorEvents'),
        where('timestampMs', '>=', startMs),
        where('timestampMs', '<=', endMs),
        orderBy('timestampMs', 'asc'),
        limit(1000)
      )
    );

    if (evSnap.empty) {
      return [];
    }

    const byDay = new Map<string, DailyAnalyticsSummary>();
    const visitorsByDay = new Map<string, Set<string>>();
    const allSeenVisitors = new Set<string>();

    const ensureDay = (dateKey: string): DailyAnalyticsSummary => {
      let existing = byDay.get(dateKey);
      if (!existing) {
        existing = {
          date: dateKey,
          pageViews: 0,
          totalVisits: 0,
          uniqueVisitors: 0,
          returningVisitors: 0,
          resumeDownloads: 0,
          contactEnquiries: 0,
          totalEngagementSeconds: 0,
          sessionCount: 0,
          pageCounts: {},
          projectViews: {},
          deviceCounts: {},
          browserCounts: {},
          sourceCounts: {},
          countryCounts: {}
        };
        byDay.set(dateKey, existing);
        visitorsByDay.set(dateKey, new Set<string>());
      }
      return existing;
    };

    for (const docSnap of evSnap.docs) {
      const ev = docSnap.data();
      const ts = Number(ev['timestampMs'] ?? Date.now());
      const dateKey = new Date(ts).toISOString().slice(0, 10);
      const day = ensureDay(dateKey);
      const visitorSet = visitorsByDay.get(dateKey)!;
      const vid = String(ev['anonymousVisitorId'] ?? '');
      const eventName = String(ev['eventName'] ?? '');
      const pagePath = String(ev['pagePath'] ?? '/');
      const device = String(ev['deviceCategory'] ?? 'desktop');
      const browser = String(ev['browser'] ?? 'Other');

      if (eventName === 'page_view') {
        day.pageViews += 1;
        day.pageCounts[pagePath] = (day.pageCounts[pagePath] ?? 0) + 1;
      } else if (eventName === 'project_view' && ev['projectSlug']) {
        const slug = String(ev['projectSlug']);
        day.projectViews[slug] = (day.projectViews[slug] ?? 0) + 1;
      } else if (eventName === 'resume_download') {
        day.resumeDownloads += 1;
      } else if (eventName === 'contact_form_submit') {
        day.contactEnquiries += 1;
      } else if (eventName === 'session_end' && ev['engagementSeconds']) {
        day.totalEngagementSeconds += Number(ev['engagementSeconds'] ?? 0);
        day.sessionCount += 1;
      } else if (eventName === 'session_start') {
        day.totalVisits += 1;
        day.deviceCounts[device] = (day.deviceCounts[device] ?? 0) + 1;
        day.browserCounts[browser] = (day.browserCounts[browser] ?? 0) + 1;
        const src = String(ev['utmSource'] ?? ev['referrer'] ?? 'Direct');
        day.sourceCounts[src] = (day.sourceCounts[src] ?? 0) + 1;
        if (vid && !visitorSet.has(vid)) {
          visitorSet.add(vid);
          day.uniqueVisitors += 1;
          if (allSeenVisitors.has(vid)) {
            day.returningVisitors += 1;
          }
          allSeenVisitors.add(vid);
        }
      }
    }

    return Array.from(byDay.values()).sort((a, b) => a.date.localeCompare(b.date));
  }

  async getPaginatedVisitorEvents(
    pageSize = 25,
    cursor?: QueryDocumentSnapshot<DocumentData> | null
  ): Promise<PaginatedEventsResult> {
    const col = collection(this.fb.firestore, 'visitorEvents');
    const q = cursor
      ? query(col, orderBy('timestampMs', 'desc'), startAfter(cursor), limit(pageSize + 1))
      : query(col, orderBy('timestampMs', 'desc'), limit(pageSize + 1));

    const snap = await getDocs(q);
    const hasMore = snap.docs.length > pageSize;
    const docs = hasMore ? snap.docs.slice(0, pageSize) : snap.docs;

    return {
      items: docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          ...(data as Omit<VisitorEventRecord, 'id' | 'createdAt'>),
          createdAt: data['createdAt']?.toDate?.()?.toISOString?.() ?? new Date(Number(data['timestampMs'] ?? Date.now())).toISOString()
        };
      }),
      lastDoc: docs.length > 0 ? docs[docs.length - 1] : null,
      hasMore
    };
  }

  // --- Live Visitor RTDB Listener ---
  subscribeLiveVisitors(callback: (visitors: LiveVisitorPresence[]) => void): () => void {
    const sessionsRef = ref(this.fb.rtdb, 'presence/sessions');
    return onValue(
      sessionsRef,
      (snapshot) => {
        const val = snapshot.val() as Record<string, LiveVisitorPresence> | null;
        if (!val) {
          callback([]);
          return;
        }
        const now = Date.now();
        const staleThresholdMs = 3 * 60 * 1000; // Filter stale sessions older than 3 minutes
        const active = Object.values(val)
          .filter((item) => item && item.online && now - Number(item.lastActivityMs || 0) < staleThresholdMs)
          .sort((a, b) => Number(b.lastActivityMs || 0) - Number(a.lastActivityMs || 0));
        callback(active);
      },
      () => {
        callback([]);
      }
    );
  }

  // --- One-Click Initial Verified Portfolio Seeding ---
  async seedInitialPortfolioData(): Promise<void> {
    const batch = writeBatch(this.fb.firestore);

    batch.set(doc(this.fb.firestore, 'websiteSettings', 'main'), {
      ...INITIAL_WEBSITE_SETTINGS,
      updatedAt: serverTimestamp()
    });

    for (const proj of INITIAL_PROJECTS) {
      const { id, ...rest } = proj;
      batch.set(doc(this.fb.firestore, 'projects', id), {
        ...rest,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
    }

    for (const exp of INITIAL_EXPERIENCES) {
      const { id, ...rest } = exp;
      batch.set(doc(this.fb.firestore, 'experiences', id), {
        ...rest,
        updatedAt: serverTimestamp()
      });
    }

    for (const skill of INITIAL_SKILLS) {
      const { id, ...rest } = skill;
      batch.set(doc(this.fb.firestore, 'skills', id), rest);
    }

    for (const edu of INITIAL_EDUCATION) {
      const { id, ...rest } = edu;
      batch.set(doc(this.fb.firestore, 'education', id), rest);
    }

    await batch.commit();
  }

  // --- Admin-Only Real-Time Notifications ---
  subscribeAdminNotifications(
    callback: (items: AdminNotificationRecord[]) => void,
    maxItems = 40
  ): () => void {
    const q = query(
      collection(this.fb.firestore, 'adminNotifications'),
      orderBy('createdAt', 'desc'),
      limit(maxItems)
    );

    return onSnapshot(
      q,
      (snap) => {
        const items: AdminNotificationRecord[] = snap.docs.map((d) => {
          const data = d.data();
          const createdAt =
            data['createdAt']?.toDate?.()?.toISOString?.() ?? new Date().toISOString();
          return {
            id: d.id,
            type: (data['type'] as AdminNotificationType) ?? 'visitor_arrived',
            title: String(data['title'] ?? 'Visitor activity'),
            summary: String(data['summary'] ?? ''),
            anonymousVisitorId: data['anonymousVisitorId']
              ? String(data['anonymousVisitorId'])
              : undefined,
            sessionId: data['sessionId'] ? String(data['sessionId']) : undefined,
            pagePath: data['pagePath'] ? String(data['pagePath']) : undefined,
            deviceCategory: data['deviceCategory'],
            browser: data['browser'] ? String(data['browser']) : undefined,
            os: data['os'] ? String(data['os']) : undefined,
            country: data['country'] ? String(data['country']) : undefined,
            referrer: data['referrer'] ? String(data['referrer']) : null,
            read: Boolean(data['read']),
            createdAt
          };
        });
        callback(items);
      },
      () => {
        callback([]);
      }
    );
  }

  async markNotificationRead(id: string): Promise<void> {
    await updateDoc(doc(this.fb.firestore, 'adminNotifications', id), { read: true });
  }

  async markAllNotificationsRead(unreadIds: string[]): Promise<void> {
    if (unreadIds.length === 0) return;
    const batch = writeBatch(this.fb.firestore);
    for (const id of unreadIds) {
      batch.update(doc(this.fb.firestore, 'adminNotifications', id), { read: true });
    }
    await batch.commit();
  }

  async deleteNotification(id: string): Promise<void> {
    await deleteDoc(doc(this.fb.firestore, 'adminNotifications', id));
  }
}
