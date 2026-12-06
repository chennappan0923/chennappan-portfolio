import { Injectable, inject, signal } from '@angular/core';
import { httpsCallable } from 'firebase/functions';
import { ContactSubmissionRequest } from '../models/contact.model';
import { AnalyticsService } from './analytics.service';
import { FirebaseClientService } from './firebase-client.service';

export interface ContactSubmitResult {
  success: boolean;
  message: string;
}

const LAST_SUBMIT_KEY = 'portfolio_last_contact_ms';
const COOLDOWN_MS = 60_000;

@Injectable({ providedIn: 'root' })
export class ContactService {
  private readonly fb = inject(FirebaseClientService);
  private readonly analytics = inject(AnalyticsService);

  readonly submitting = signal<boolean>(false);

  async submitEnquiry(payload: ContactSubmissionRequest): Promise<ContactSubmitResult> {
    if (payload.honeypot && payload.honeypot.trim().length > 0) {
      // Silent success for automated spam bots filling hidden fields
      return {
        success: true,
        message: 'Thank you for your message. I will review it shortly.'
      };
    }

    if (this.fb.isBrowser) {
      try {
        const last = Number(localStorage.getItem(LAST_SUBMIT_KEY) ?? '0');
        if (last && Date.now() - last < COOLDOWN_MS) {
          return {
            success: false,
            message: 'Please wait a minute before sending another enquiry.'
          };
        }
      } catch {
        // Ignore storage access errors
      }
    }

    this.submitting.set(true);
    try {
      const callable = httpsCallable<ContactSubmissionRequest, { ok: boolean; message?: string }>(
        this.fb.functions,
        'submitContactEnquiry'
      );

      const sanitized: ContactSubmissionRequest = {
        name: payload.name.trim(),
        email: payload.email.trim().toLowerCase(),
        company: (payload.company ?? '').trim(),
        subject: payload.subject.trim(),
        message: payload.message.trim(),
        sessionId: this.analytics.sessionId()
      };

      const res = await callable(sanitized);
      if (res.data?.ok) {
        if (this.fb.isBrowser) {
          try {
            localStorage.setItem(LAST_SUBMIT_KEY, String(Date.now()));
          } catch {
            // ignore
          }
        }
        void this.analytics.trackEvent('contact_form_submit', {
          pagePath: '/contact',
          label: sanitized.subject.slice(0, 60)
        });
        return {
          success: true,
          message:
            res.data.message ??
            'Your enquiry has been received. Thank you for reaching out — I will respond shortly.'
        };
      }

      return {
        success: false,
        message: res.data?.message ?? 'Unable to submit your enquiry right now.'
      };
    } catch (err: unknown) {
      const msg = (err as { message?: string })?.message ?? '';
      if (msg.includes('resource-exhausted')) {
        return {
          success: false,
          message: 'Too many requests in a short window. Please try again later or email directly.'
        };
      }
      return {
        success: false,
        message:
          'Unable to reach the enquiry service right now. You can contact me directly at chennaoct111020@gmail.com.'
      };
    } finally {
      this.submitting.set(false);
    }
  }
}
