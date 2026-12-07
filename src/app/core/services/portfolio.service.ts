import { Injectable, inject, signal } from '@angular/core';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  where
} from 'firebase/firestore';
import {
  INITIAL_EDUCATION,
  INITIAL_EXPERIENCES,
  INITIAL_HIGHLIGHTS,
  INITIAL_PROJECTS,
  INITIAL_SKILLS,
  INITIAL_WEBSITE_SETTINGS
} from '../data/initial-portfolio.data';
import {
  AchievementHighlight,
  EducationRecord,
  ExperienceRecord,
  ProjectItem,
  SkillItem,
  WebsiteSettings
} from '../models/portfolio.model';
import { FirebaseClientService } from './firebase-client.service';

@Injectable({ providedIn: 'root' })
export class PortfolioService {
  private readonly fb = inject(FirebaseClientService);

  readonly settings = signal<WebsiteSettings>(INITIAL_WEBSITE_SETTINGS);
  readonly highlights = signal<AchievementHighlight[]>(INITIAL_HIGHLIGHTS);
  readonly skills = signal<SkillItem[]>(INITIAL_SKILLS);
  readonly experiences = signal<ExperienceRecord[]>(INITIAL_EXPERIENCES);
  readonly projects = signal<ProjectItem[]>(INITIAL_PROJECTS);
  readonly education = signal<EducationRecord[]>(INITIAL_EDUCATION);

  readonly loading = signal<boolean>(false);
  readonly loadedFromFirestore = signal<boolean>(false);
  private loadPromise: Promise<void> | null = null;

  async loadPublicPortfolio(forceRefresh = false): Promise<void> {
    if (this.loadPromise && !forceRefresh) {
      return this.loadPromise;
    }

    this.loadPromise = this.fetchAllPublicCollections().finally(() => {
      this.loading.set(false);
    });
    return this.loadPromise;
  }

  invalidateCache(): void {
    this.loadPromise = null;
  }

  getProjectBySlug(slug: string): ProjectItem | undefined {
    return this.projects().find((p) => p.slug === slug);
  }

  getMailtoHref(subject = 'Portfolio Enquiry - Chennappan'): string {
    const email = this.settings().email.trim();
    return `mailto:${email}?subject=${encodeURIComponent(subject)}`;
  }

  getWhatsAppHref(
    text = 'Hi Chennappan, I reviewed your SQL Server & .NET Developer portfolio and would like to connect.'
  ): string {
    const raw = (this.settings().whatsappNumber || this.settings().phone || '').replace(/\D/g, '');
    const normalized = raw.length === 10 ? `91${raw}` : raw;
    return `https://wa.me/${normalized}?text=${encodeURIComponent(text)}`;
  }

  private async fetchAllPublicCollections(): Promise<void> {
    this.loading.set(true);
    try {
      const [settingsSnap, projectsSnap, experiencesSnap, skillsSnap, educationSnap] =
        await Promise.all([
          getDoc(doc(this.fb.firestore, 'websiteSettings', 'main')),
          getDocs(
            query(
              collection(this.fb.firestore, 'projects'),
              where('published', '==', true),
              orderBy('displayOrder', 'asc')
            )
          ),
          getDocs(
            query(
              collection(this.fb.firestore, 'experiences'),
              where('published', '==', true),
              orderBy('displayOrder', 'asc')
            )
          ),
          getDocs(
            query(
              collection(this.fb.firestore, 'skills'),
              where('published', '==', true),
              orderBy('displayOrder', 'asc')
            )
          ),
          getDocs(
            query(
              collection(this.fb.firestore, 'education'),
              where('published', '==', true),
              orderBy('displayOrder', 'asc')
            )
          )
        ]);

      let anyFirestoreData = false;

      if (settingsSnap.exists()) {
        this.settings.set({
          ...INITIAL_WEBSITE_SETTINGS,
          ...(settingsSnap.data() as Partial<WebsiteSettings>)
        });
        anyFirestoreData = true;
      }

      if (!projectsSnap.empty) {
        this.projects.set(
          projectsSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ProjectItem, 'id'>) }))
        );
        anyFirestoreData = true;
      }

      if (!experiencesSnap.empty) {
        this.experiences.set(
          experiencesSnap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<ExperienceRecord, 'id'>)
          }))
        );
        anyFirestoreData = true;
      }

      if (!skillsSnap.empty) {
        this.skills.set(
          skillsSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<SkillItem, 'id'>) }))
        );
        anyFirestoreData = true;
      }

      if (!educationSnap.empty) {
        this.education.set(
          educationSnap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<EducationRecord, 'id'>)
          }))
        );
        anyFirestoreData = true;
      }

      this.loadedFromFirestore.set(anyFirestoreData);
    } catch {
      // Keep verified resume defaults if Firestore is offline or not yet seeded
      this.loadedFromFirestore.set(false);
    }
  }
}
