# Deployment, Security, Schema & Verification Guide

## 1. Firestore Database Schema

| Collection | Purpose | Access Policy |
|---|---|---|
| `websiteSettings/main` | Display name, headline, bio, contact links, resume URL, availability, SEO tags | Public `read`; Admin `write` |
| `projects/{id}` | Project case studies (`slug`, `published`, `featured`, `displayOrder`, `metricComparison`, etc.) | Public `read` (`published == true`); Admin `write` |
| `experiences/{id}` | Employment timeline (`company`, `role`, `period`, `responsibilities`, `technologies`, `published`) | Public `read` (`published == true`); Admin `write` |
| `skills/{id}` | Categorized skills (`name`, `category`, `isPrimary`, `displayOrder`, `published`) | Public `read` (`published == true`); Admin `write` |
| `education/{id}` | Education records (`degree`, `institution`, `scoreValue`, `published`) | Public `read` (`published == true`); Admin `write` |
| `contactMessages/{id}` | Private recruiter enquiries (`name`, `email`, `company`, `subject`, `message`, `status`, `createdAt`) | Admin `read/update/delete`; created only by Cloud Function |
| `analyticsDaily/{YYYY-MM-DD}` | Pre-aggregated daily metrics (`totalVisits`, `uniqueVisitors`, `returningVisitors`, `pageViews`, `resumeDownloads`, `contactEnquiries`, `pageCounts`, `projectViews`, `deviceCounts`, `browserCounts`, `sourceCounts`, `countryCounts`) | Admin `read`; written only by Cloud Function |
| `visitorEvents/{id}` | Retained anonymous event stream (`expiresAt` set to +90 days) | Admin `read`; written only by Cloud Function |
| `visitorDailyDedup/{id}` | Daily anonymous visitor deduplication (`expiresAt` +90 days) | Server-only (`false` to clients) |
| `visitorKnown/{id}` | Hashed anonymous visitor first-seen tracking | Server-only (`false` to clients) |
| `rateLimits/{id}` | Hashed rate-limiting counters (`expiresAt` +2h) | Server-only (`false` to clients) |

**Recommended Firestore TTL Policy:** In Firebase Console -> Firestore -> Time-to-live, enable TTL on field `expiresAt` for `visitorEvents`, `visitorDailyDedup`, and `rateLimits` (in addition to the scheduled `cleanupExpiredAnalytics` Cloud Function).

---

## 2. Firebase Services Deployment

1. Authenticate Firebase CLI and select project:
   ```bash
   firebase login
   firebase use chennappansportfolio
   ```
2. Enable services in **Firebase Console** (`chennappansportfolio`):
   - **Authentication:** Enable *Email/Password* and *Google* providers. Disable public sign-up flows in UI; only allow existing admin users.
   - **Cloud Firestore:** Create database in production mode.
   - **Realtime Database:** Create RTDB instance (`https://chennappansportfolio-default-rtdb.firebaseio.com`).
   - **Firebase Storage:** Initialize default bucket (`chennappansportfolio.firebasestorage.app`).
   - **Cloud Functions (Blaze plan required for Cloud Functions & Scheduler):** Deploy backend functions.
3. Deploy rules, indexes, and functions:
   ```bash
   firebase deploy --only firestore,database,storage,functions
   ```

---

## 3. Admin Account & Custom Claim Setup

1. In **Firebase Console -> Authentication -> Users**, create or locate `chennaoct111020@gmail.com` (and verify email if using Email/Password, or sign in once with Google so the account exists with `email_verified: true`).
2. Download a **temporary** Service Account key from *Project Settings -> Service Accounts* (store outside the repo; **never commit it to GitHub**).
3. Run the claim script locally:
   ```powershell
   $env:GOOGLE_APPLICATION_CREDENTIALS="C:\secure\serviceAccountKey.json"
   node scripts/set-admin-claim.mjs chennaoct111020@gmail.com
   ```
4. Delete the local service account JSON when finished, sign out of `/admin` if logged in, and sign back in at `/admin/login`.
5. On `/admin`, click **Seed Verified Portfolio Data** to populate Firestore collections with Chennappan's verified resume content.

---

## 4. Google Analytics 4 & App Check

- **GA4:** `measurementId: G-G2JGMK8VJ9` is configured in `src/environments/environment*.ts`. Events are sent only when the visitor has not opted out.
- **App Check:**
  1. Register your site in Firebase Console -> App Check with **reCAPTCHA v3** (or reCAPTCHA Enterprise).
  2. Set `appCheckSiteKey` in `src/environments/environment.prod.ts`.
  3. Enforce App Check on Firestore, RTDB, Storage, and Cloud Functions after verifying live traffic.

---

## 5. Vercel Deployment & Custom Domain

1. Push the repository to GitHub (ensure `.gitignore` excludes `.env`, `serviceAccountKey.json`, `node_modules`, and `dist`).
2. Import the GitHub repository in **Vercel**:
   - Framework Preset: **Angular**
   - Build Command: `npm run build`
   - Output Directory: `dist/chennappan-portfolio/browser`
   - `vercel.json` handles SPA rewrites (`/(.*) -> /index.html`) and security headers.
3. Preview deployments work automatically on pull requests.
4. **Firebase Auth Authorized Domains:** Add your Vercel domain (`*.vercel.app` / `your-project.vercel.app`) to **Firebase Console -> Authentication -> Settings -> Authorized domains** so Google Sign-In works in production.
5. **Connecting a Custom Domain Later:**
   - In Vercel Project -> **Settings -> Domains**, add `yourdomain.com` and `www.yourdomain.com`.
   - Update your DNS `A` / `CNAME` records as instructed by Vercel.
   - Add the new custom domain to Firebase Authentication **Authorized domains** and reCAPTCHA / App Check allowed domains.
   - Update `public/sitemap.xml` URLs if desired to use full `https://yourdomain.com/...` paths.

---

## 6. Testing & Production Readiness Checklist

### Public Website
- [ ] All navbar and footer routes load without 404 or console errors (`/`, `/about`, `/skills`, `/experience`, `/projects`, `/projects/:slug`, `/education`, `/contact`, `/privacy`).
- [ ] Theme toggle switches Dark (`#0B0F19`) / Light (`#F8FAFC`) and persists across page reloads.
- [ ] Resume download opens/downloads `Chennappan_Resume.pdf` and fires `resume_download`.
- [ ] Contact form validates inputs, blocks spam honeypot, submits via `submitContactEnquiry`, and shows confirmation.
- [ ] Responsive layout verified at `360px`, `390px`, `768px`, `1024px`, `1440px`, `1920px` with zero horizontal overflow.

### Authentication & Security
- [ ] Unauthenticated access to `/admin` redirects to `/admin/login`.
- [ ] Non-admin authenticated Google/Email account receives access denied and is signed out.
- [ ] Firestore rules reject anonymous/non-admin reads on `contactMessages`, `analyticsDaily`, `visitorEvents`.
- [ ] Firestore rules reject non-admin writes to `projects`, `experiences`, `skills`, `websiteSettings`.
- [ ] No Admin SDK keys or private secrets exist in `src/` or Git history.

### Admin Dashboard & Analytics
- [ ] Project, Experience, and Skills CRUD operations persist in Firestore and reflect on public pages.
- [ ] Contact message statuses (`new`, `read`, `replied`, `archived`) filter and update properly.
- [ ] Resume PDF upload enforces `.pdf` and `<= 5 MB` and updates public download link.
- [ ] Analytics reports filter by Today, Yesterday, 7d, 30d, 90d, and Custom Range using `analyticsDaily`.
- [ ] Live Visitor dashboard displays estimated active RTDB sessions and filters stale sessions (>3m).
