export interface WebsiteSettings {
  displayName: string;
  headline: string;
  tagline: string;
  shortIntro: string;
  aboutParagraphs: string[];
  email: string;
  phone: string;
  showPhonePublicly: boolean;
  whatsappNumber?: string;
  showWhatsApp?: boolean;
  location: string;
  linkedinUrl: string;
  githubUrl: string;
  profilePhotoUrl: string;
  availabilityStatus: string;
  availabilityActive: boolean;
  resumeUrl: string;
  resumeFileName: string;
  resumeUpdatedAt?: string;
  seoTitle: string;
  seoDescription: string;
  ogImageUrl: string;
  updatedAt?: string;
}

export interface AchievementHighlight {
  id: string;
  value: string;
  label: string;
  scopeNote: string;
}

export interface SkillItem {
  id: string;
  name: string;
  category: SkillCategory;
  isPrimary: boolean;
  displayOrder: number;
  published: boolean;
}

export type SkillCategory =
  | 'Database Development'
  | 'Performance Optimization'
  | 'Backend Development'
  | 'Frontend Development'
  | 'Database Design'
  | 'Development Tools';

export interface ExperienceRecord {
  id: string;
  company: string;
  role: string;
  period: string;
  location: string;
  companyDescription: string;
  projectEnvironment: string;
  technologies: string[];
  responsibilities: string[];
  displayOrder: number;
  published: boolean;
  updatedAt?: string;
}

export interface ProjectMetricComparison {
  label: string;
  beforeLabel: string;
  beforeValue: number;
  afterLabel: string;
  afterValue: number;
  unit: string;
  improvementNote: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  slug: string;
  category: string;
  shortDescription: string;
  overview: string;
  businessProblem: string;
  objectives: string[];
  businessFunctionality: string[];
  technologies: string[];
  responsibilities: string[];
  technicalDetails: string[];
  databaseDesignAndIntegration: string[];
  challenges: string[];
  solutions: string[];
  outcomes: string[];
  businessImpact: string;
  confidentialityNotice: string;
  thumbnailUrl?: string;
  metricComparison?: ProjectMetricComparison;
  featured: boolean;
  published: boolean;
  displayOrder: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface EducationRecord {
  id: string;
  degree: string;
  fieldOfStudy: string;
  institution: string;
  location: string;
  scoreLabel: string;
  scoreValue: string;
  highlights: string[];
  displayOrder: number;
  published: boolean;
}
