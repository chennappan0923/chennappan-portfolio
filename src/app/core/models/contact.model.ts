export type EnquiryStatus = 'new' | 'read' | 'replied' | 'archived';

export interface ContactSubmissionRequest {
  name: string;
  email: string;
  company?: string;
  subject: string;
  message: string;
  honeypot?: string;
  sessionId?: string;
}

export interface ContactMessageRecord {
  id: string;
  name: string;
  email: string;
  company: string;
  subject: string;
  message: string;
  status: EnquiryStatus;
  createdAt: string;
  updatedAt?: string;
}
