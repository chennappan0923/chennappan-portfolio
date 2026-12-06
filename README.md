# Chennappan — Developer Portfolio & Visitor Analytics Platform

Production-ready personal developer portfolio and visitor analytics platform built with **Angular 21 LTS**, **Standard CSS Design System (Dark & Light Themes)**, **Firebase Ecosystem**, and **Vercel SPA Hosting**.

---

## 1. Architecture Overview

- **Frontend:** Angular 21 (standalone components, signals, lazy-loaded public & admin routes, Reactive Forms, standard CSS variables without Bootstrap/Tailwind).
- **Backend & Data:**
  - **Cloud Firestore:** Dynamic portfolio content (`websiteSettings`, `projects`, `experiences`, `skills`, `education`), private enquiries (`contactMessages`), daily aggregated summaries (`analyticsDaily`), and retained event logs (`visitorEvents`).
  - **Firebase Realtime Database:** Approximate live visitor presence (`/presence/sessions`) with `onDisconnect().remove()` and 30s heartbeats.
  - **Firebase Authentication:** Email/Password + Google Sign-In with server-verified `admin: true` custom claims and email allowlist (`chennaoct111020@gmail.com`).
  - **Firebase Cloud Functions (Node 22):** `ingestVisitorEvent`, `submitContactEnquiry`, `cleanupExpiredAnalytics`.
  - **Firebase Storage:** Admin-uploaded PDF resumes & project/profile images (`public/`).
  - **Firebase Analytics (GA4) & App Check:** Standard web metrics respecting explicit visitor consent/opt-out.
- **Hosting:** Vercel (`vercel.json` SPA rewrites + security headers).

---

## 2. Project Folder Structure

```text
Portfolio/
├── public/
│   ├── documents/Chennappan_Resume.pdf
│   ├── images/ (profile-placeholder.svg, og-preview.svg)
│   ├── robots.txt
│   └── sitemap.xml
├── src/
│   ├── app/
│   │   ├── core/
│   │   │   ├── auth/ (auth.service.ts)
│   │   │   ├── data/ (initial-portfolio.data.ts)
│   │   │   ├── guards/ (admin.guard.ts)
│   │   │   ├── models/ (portfolio.model.ts, analytics.model.ts, contact.model.ts)
│   │   │   └── services/ (firebase-client, theme, seo, portfolio, contact, analytics, admin-data)
│   │   ├── shared/
│   │   │   ├── components/ (icon, navbar, footer, theme-toggle, analytics-consent, confirm-dialog, charts/*)
│   │   │   └── layouts/ (public-layout, admin-layout)
│   │   ├── public/ (home, about, skills, experience, projects, project-details, education, contact, privacy)
│   │   ├── admin/ (login, dashboard, visitors, analytics, projects, experiences, skills, messages, resume, settings)
│   │   ├── app.config.ts
│   │   └── app.routes.ts
│   ├── environments/ (environment.ts, environment.prod.ts)
│   └── styles/ (variables.css, themes.css, global.css, responsive.css)
├── functions/src/index.ts
├── scripts/set-admin-claim.mjs
├── docs/DEPLOYMENT_AND_SECURITY.md
├── firestore.rules
├── firestore.indexes.json
├── database.rules.json
├── storage.rules
├── firebase.json
└── vercel.json
```

---

## 3. Local Development Setup

**Prerequisites:** Node.js `v22.x` (`v22.22.3` verified), npm `v10+`, Firebase CLI (`npm i -g firebase-tools`).

1. Install dependencies:
   ```bash
   npm install
   cd functions && npm install && npm run build && cd ..
   ```
2. Run Angular development server:
   ```bash
   npm start
   ```
   Open `http://localhost:4200`.

3. Run tests and production build:
   ```bash
   npm test
   npm run build
   ```

---

## 4. Firebase & Admin Setup

See [docs/DEPLOYMENT_AND_SECURITY.md](docs/DEPLOYMENT_AND_SECURITY.md) for complete instructions on:
- Deploying Firestore, Realtime Database, Storage rules, and Cloud Functions
- Setting up the `admin: true` Firebase Auth custom claim (`scripts/set-admin-claim.mjs`)
- Seeding initial verified portfolio data from `/admin`
- Configuring Google Analytics 4 & Firebase App Check
- Deploying to Vercel & connecting a custom domain later
