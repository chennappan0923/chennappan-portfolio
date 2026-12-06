import * as crypto from 'node:crypto';
import * as admin from 'firebase-admin';
import { FieldValue, Timestamp } from 'firebase-admin/firestore';
import { HttpsError, onCall } from 'firebase-functions/v2/https';
import { onSchedule } from 'firebase-functions/v2/scheduler';

admin.initializeApp();
const db = admin.firestore();

const ALLOWED_EVENTS = new Set([
  'page_view',
  'session_start',
  'session_end',
  'project_view',
  'resume_download',
  'contact_form_start',
  'contact_form_submit',
  'email_click',
  'linkedin_click',
  'github_click',
  'navigation_click',
  'theme_change',
  'external_link_click'
]);

const ALLOWED_DEVICES = new Set(['desktop', 'tablet', 'mobile']);

function sanitizeKey(input: string, fallback = 'unknown'): string {
  const cleaned = input.trim().replace(/[.~*/[\]]+/g, '_').slice(0, 80);
  return cleaned || fallback;
}

function sanitizeText(input: unknown, maxLen: number): string {
  if (typeof input !== 'string') return '';
  // Strip ASCII control characters except newline/tab
  return input.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '').trim().slice(0, maxLen);
}

function hashIdentifier(raw: string): string {
  return crypto.createHash('sha256').update(raw).digest('hex').slice(0, 24);
}

export const ingestVisitorEvent = onCall({ cors: true }, async (request) => {
  const data = (request.data ?? {}) as Record<string, unknown>;
  const eventName = sanitizeText(data['eventName'], 40);
  const anonymousVisitorId = sanitizeText(data['anonymousVisitorId'], 64);
  const sessionId = sanitizeText(data['sessionId'], 64);
  const pagePath = sanitizeText(data['pagePath'], 150) || '/';
  const deviceCategory = sanitizeText(data['deviceCategory'], 16);
  const browser = sanitizeText(data['browser'], 40) || 'Other';
  const os = sanitizeText(data['os'], 40) || 'Other';

  if (!ALLOWED_EVENTS.has(eventName)) {
    throw new HttpsError('invalid-argument', 'Invalid analytics event name.');
  }
  if (!anonymousVisitorId || !sessionId) {
    throw new HttpsError('invalid-argument', 'Anonymous visitor and session identifiers are required.');
  }
  if (!ALLOWED_DEVICES.has(deviceCategory)) {
    throw new HttpsError('invalid-argument', 'Invalid device category.');
  }

  // Extract coarse country header only if provided by hosting proxy; never store raw IP
  const rawCountry =
    request.rawRequest?.headers['x-appengine-country'] ??
    request.rawRequest?.headers['x-vercel-ip-country'] ??
    'Unknown';
  const country = sanitizeKey(Array.isArray(rawCountry) ? rawCountry[0] : String(rawCountry), 'Unknown');

  const referrer = sanitizeText(data['referrer'], 120) || null;
  const utmSource = sanitizeText(data['utmSource'], 64) || null;
  const utmMedium = sanitizeText(data['utmMedium'], 64) || null;
  const utmCampaign = sanitizeText(data['utmCampaign'], 64) || null;
  const projectSlug = sanitizeText(data['projectSlug'], 100) || null;
  const label = sanitizeText(data['label'], 100) || null;
  const engagementSeconds =
    typeof data['engagementSeconds'] === 'number' && data['engagementSeconds'] > 0
      ? Math.min(Math.round(data['engagementSeconds']), 7200)
      : 0;

  const now = new Date();
  const dateKey = now.toISOString().slice(0, 10);
  const expiresAt = Timestamp.fromDate(new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000));

  // Simple session burst rate limit (max 60 events per minute)
  const rateRef = db.collection('rateLimits').doc(`ev_${hashIdentifier(sessionId)}_${now.toISOString().slice(0, 16)}`);
  const allowed = await db.runTransaction(async (tx) => {
    const snap = await tx.get(rateRef);
    const count = snap.exists ? Number(snap.data()?.['count'] ?? 0) : 0;
    if (count >= 60) {
      return false;
    }
    tx.set(rateRef, { count: count + 1, expiresAt: Timestamp.fromDate(new Date(now.getTime() + 3600_000)) }, { merge: true });
    return true;
  });

  if (!allowed) {
    throw new HttpsError('resource-exhausted', 'Analytics rate limit exceeded.');
  }

  // Write raw event (no IP address stored)
  await db.collection('visitorEvents').add({
    eventName,
    anonymousVisitorId,
    sessionId,
    pagePath,
    deviceCategory,
    browser,
    os,
    country,
    referrer,
    utmSource,
    utmMedium,
    utmCampaign,
    projectSlug,
    label,
    engagementSeconds,
    timestampMs: Date.now(),
    createdAt: FieldValue.serverTimestamp(),
    expiresAt
  });

  // Update daily aggregated metrics atomically using nested map objects (safe with set(..., { merge: true }))
  const dailyRef = db.collection('analyticsDaily').doc(dateKey);
  const dailyUpdates: Record<string, unknown> = {
    date: dateKey,
    updatedAt: FieldValue.serverTimestamp()
  };

  if (eventName === 'page_view') {
    dailyUpdates['pageViews'] = FieldValue.increment(1);
    dailyUpdates['pageCounts'] = {
      [sanitizeKey(pagePath, '/')]: FieldValue.increment(1)
    };
  }

  if (eventName === 'project_view' && projectSlug) {
    dailyUpdates['projectViews'] = {
      [sanitizeKey(projectSlug)]: FieldValue.increment(1)
    };
  }

  if (eventName === 'resume_download') {
    dailyUpdates['resumeDownloads'] = FieldValue.increment(1);
    await db.collection('adminNotifications').add({
      type: 'resume_download',
      title: 'Resume downloaded',
      summary: `${deviceCategory} • ${browser} (${os}) • Region: ${country}`,
      anonymousVisitorId,
      sessionId,
      pagePath,
      deviceCategory,
      browser,
      os,
      country,
      referrer,
      read: false,
      createdAt: FieldValue.serverTimestamp(),
      expiresAt: Timestamp.fromDate(new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000))
    });
  }

  if (eventName === 'session_end' && engagementSeconds > 0) {
    dailyUpdates['totalEngagementSeconds'] = FieldValue.increment(engagementSeconds);
    dailyUpdates['sessionCount'] = FieldValue.increment(1);
  }

  if (eventName === 'session_start') {
    dailyUpdates['totalVisits'] = FieldValue.increment(1);
    dailyUpdates['deviceCounts'] = {
      [sanitizeKey(deviceCategory)]: FieldValue.increment(1)
    };
    dailyUpdates['browserCounts'] = {
      [sanitizeKey(browser)]: FieldValue.increment(1)
    };
    dailyUpdates['countryCounts'] = {
      [country]: FieldValue.increment(1)
    };
    const sourceKey = sanitizeKey(utmSource ?? referrer ?? 'Direct', 'Direct');
    dailyUpdates['sourceCounts'] = {
      [sourceKey]: FieldValue.increment(1)
    };

    // Create an admin-only visitor arrival notification in Firestore
    await db.collection('adminNotifications').add({
      type: 'visitor_arrived',
      title: `New visitor on ${pagePath}`,
      summary: `${deviceCategory} • ${browser} (${os}) • Region: ${country}${referrer ? ` • Ref: ${referrer}` : ''}`,
      anonymousVisitorId,
      sessionId,
      pagePath,
      deviceCategory,
      browser,
      os,
      country,
      referrer,
      read: false,
      createdAt: FieldValue.serverTimestamp(),
      expiresAt: Timestamp.fromDate(new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000))
    });

    // Deduplicate daily unique vs returning visitor
    const dedupRef = db.collection('visitorDailyDedup').doc(`${dateKey}_${hashIdentifier(anonymousVisitorId)}`);
    const knownRef = db.collection('visitorKnown').doc(hashIdentifier(anonymousVisitorId));

    await db.runTransaction(async (tx) => {
      const [dedupSnap, knownSnap] = await Promise.all([tx.get(dedupRef), tx.get(knownRef)]);
      if (!dedupSnap.exists) {
        dailyUpdates['uniqueVisitors'] = FieldValue.increment(1);
        if (knownSnap.exists) {
          dailyUpdates['returningVisitors'] = FieldValue.increment(1);
        }
        tx.set(dedupRef, { createdAt: FieldValue.serverTimestamp(), expiresAt });
      }
      if (!knownSnap.exists) {
        tx.set(knownRef, { firstSeen: FieldValue.serverTimestamp() });
      }
      tx.set(dailyRef, dailyUpdates, { merge: true });
    });
  } else {
    await dailyRef.set(dailyUpdates, { merge: true });
  }

  return { ok: true };
});

export const submitContactEnquiry = onCall({ cors: true }, async (request) => {
  const data = (request.data ?? {}) as Record<string, unknown>;
  const name = sanitizeText(data['name'], 100);
  const email = sanitizeText(data['email'], 150).toLowerCase();
  const company = sanitizeText(data['company'], 120);
  const subject = sanitizeText(data['subject'], 150);
  const message = sanitizeText(data['message'], 3000);
  const sessionId = sanitizeText(data['sessionId'], 64);

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (name.length < 2) {
    throw new HttpsError('invalid-argument', 'Name must be at least 2 characters.');
  }
  if (!emailRegex.test(email)) {
    throw new HttpsError('invalid-argument', 'A valid email address is required.');
  }
  if (subject.length < 3) {
    throw new HttpsError('invalid-argument', 'Subject must be at least 3 characters.');
  }
  if (message.length < 10) {
    throw new HttpsError('invalid-argument', 'Message must be at least 10 characters.');
  }

  // Rate limit by hashed IP + session (never store raw IP)
  const ip =
    (request.rawRequest?.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() ||
    request.rawRequest?.ip ||
    sessionId ||
    'unknown';
  const hourKey = new Date().toISOString().slice(0, 13);
  const limitRef = db.collection('rateLimits').doc(`contact_${hashIdentifier(ip)}_${hourKey}`);

  const allowed = await db.runTransaction(async (tx) => {
    const snap = await tx.get(limitRef);
    const count = snap.exists ? Number(snap.data()?.['count'] ?? 0) : 0;
    if (count >= 3) {
      return false;
    }
    tx.set(
      limitRef,
      {
        count: count + 1,
        expiresAt: Timestamp.fromDate(new Date(Date.now() + 2 * 3600_000))
      },
      { merge: true }
    );
    return true;
  });

  if (!allowed) {
    throw new HttpsError('resource-exhausted', 'Rate limit exceeded. Please try again later.');
  }

  await db.collection('contactMessages').add({
    name,
    email,
    company,
    subject,
    message,
    status: 'new',
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp()
  });

  await db.collection('adminNotifications').add({
    type: 'contact_enquiry',
    title: `New enquiry: ${subject.slice(0, 60)}`,
    summary: `From ${name}${company ? ` (${company})` : ''}`,
    pagePath: '/contact',
    read: false,
    createdAt: FieldValue.serverTimestamp(),
    expiresAt: Timestamp.fromDate(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000))
  });

  const dateKey = new Date().toISOString().slice(0, 10);
  await db.collection('analyticsDaily').doc(dateKey).set(
    {
      date: dateKey,
      contactEnquiries: FieldValue.increment(1),
      updatedAt: FieldValue.serverTimestamp()
    },
    { merge: true }
  );

  return {
    ok: true,
    message: 'Thank you for your enquiry. Your message has been stored securely.'
  };
});

export const cleanupExpiredAnalytics = onSchedule('every 24 hours', async () => {
  const nowTs = Timestamp.now();
  const collections = ['visitorEvents', 'visitorDailyDedup', 'rateLimits', 'adminNotifications'];

  for (const colName of collections) {
    const snap = await db
      .collection(colName)
      .where('expiresAt', '<=', nowTs)
      .limit(400)
      .get();

    if (!snap.empty) {
      const batch = db.batch();
      snap.docs.forEach((docSnap) => batch.delete(docSnap.ref));
      await batch.commit();
    }
  }
});
