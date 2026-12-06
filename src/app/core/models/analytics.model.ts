export type AnalyticsEventName =
  | 'page_view'
  | 'session_start'
  | 'session_end'
  | 'project_view'
  | 'resume_download'
  | 'contact_form_start'
  | 'contact_form_submit'
  | 'email_click'
  | 'linkedin_click'
  | 'github_click'
  | 'navigation_click'
  | 'theme_change'
  | 'external_link_click';

export type DeviceCategory = 'desktop' | 'tablet' | 'mobile';

export interface VisitorEventPayload {
  eventName: AnalyticsEventName;
  anonymousVisitorId: string;
  sessionId: string;
  pagePath: string;
  deviceCategory: DeviceCategory;
  browser: string;
  os: string;
  referrer: string | null;
  utmSource: string | null;
  utmMedium: string | null;
  utmCampaign: string | null;
  projectSlug?: string | null;
  label?: string | null;
  engagementSeconds?: number;
  timestampMs: number;
}

export interface VisitorEventRecord extends VisitorEventPayload {
  id: string;
  createdAt: string;
}

export interface LiveVisitorPresence {
  sessionId: string;
  anonymousVisitorId: string;
  currentPage: string;
  deviceCategory: DeviceCategory;
  browser: string;
  os: string;
  approximateLocation: string;
  sessionStartMs: number;
  lastActivityMs: number;
  online: boolean;
}

export interface DailyAnalyticsSummary {
  date: string; // YYYY-MM-DD (UTC)
  pageViews: number;
  totalVisits: number;
  uniqueVisitors: number;
  returningVisitors: number;
  resumeDownloads: number;
  contactEnquiries: number;
  totalEngagementSeconds: number;
  sessionCount: number;
  pageCounts: Record<string, number>;
  projectViews: Record<string, number>;
  deviceCounts: Record<string, number>;
  browserCounts: Record<string, number>;
  sourceCounts: Record<string, number>;
  countryCounts: Record<string, number>;
}

export type AnalyticsDatePreset =
  | 'today'
  | 'yesterday'
  | '7d'
  | '30d'
  | '90d'
  | 'custom';

export interface AnalyticsRangeFilter {
  preset: AnalyticsDatePreset;
  startDate: string; // YYYY-MM-DD
  endDate: string;   // YYYY-MM-DD
}

export type AdminNotificationType = 'visitor_arrived' | 'resume_download' | 'contact_enquiry';

export interface AdminNotificationRecord {
  id: string;
  type: AdminNotificationType;
  title: string;
  summary: string;
  anonymousVisitorId?: string;
  sessionId?: string;
  pagePath?: string;
  deviceCategory?: DeviceCategory;
  browser?: string;
  os?: string;
  country?: string;
  referrer?: string | null;
  read: boolean;
  createdAt: string;
}

