# CLAUDE.md — HiredByMorning Technical Reference

> Authoritative technical reference. Update when changes are made.

---

## 1. Project Overview

**HiredByMorning** — AI-powered job search intelligence platform. Helps job seekers optimize resumes for ATS, tailor to JDs, generate cover letters, track applications.

**Core:** True ATS scoring via Claude AI, resume enhancement to 85%+, resume tailoring, job feed, multi-tier SaaS with Razorpay.
**Market:** Indian job seekers (INR pricing, Razorpay, en-IN locale).
**Admin:** `princeofpersiaww2017@gmail.com`

---

## 2. Tech Stack

- **Framework:** Next.js 14.2.18 (App Router), React 18, TypeScript 5.7.2
- **Database:** Neon PostgreSQL via Prisma 5.22
- **Auth:** NextAuth v5 (beta.25) — Google OAuth + Credentials
- **AI:** `@anthropic-ai/sdk` v0.32.1 → Claude `claude-opus-4-6`
- **UI:** TailwindCSS 3.4.16, Framer Motion, Lucide icons, Recharts, Sonner toasts
- **State:** Zustand 5, TanStack React Query 5
- **Forms:** React Hook Form + Zod
- **Files:** pdf-parse, mammoth (DOCX), @react-pdf/renderer, docx
- **Payments:** Razorpay (India)
- **Email:** Resend
- **Queue:** BullMQ + ioredis (not configured in dev)
- **Tests:** Vitest

---

## 3. Environment Variables

### Required
```
DATABASE_URL, NEXTAUTH_SECRET, NEXTAUTH_URL, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, ANTHROPIC_API_KEY, ADMIN_EMAILS
```

### Optional
```
REDIS_URL, AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, AWS_S3_BUCKET, AWS_REGION, AWS_S3_ENDPOINT,
RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET, RAZORPAY_WEBHOOK_SECRET, RAZORPAY_PLAN_SMART, RAZORPAY_PLAN_INTELLIGENCE,
NEXT_PUBLIC_RAZORPAY_KEY_ID, RESEND_API_KEY, EMAIL_FROM, SENTRY_DSN, CRON_SECRET, NEXT_PUBLIC_APP_URL
```

### Dev Status (2026-03-01)
✅ DATABASE_URL, ANTHROPIC_API_KEY, GOOGLE_*, NEXTAUTH_*, ADMIN_EMAILS
❌ AWS (local fallback), RAZORPAY (disabled), RESEND (silent fail), REDIS (in-memory)

---

## 4. Project Structure

```
prisma/schema.prisma              # DB schema (source of truth)
public/uploads/                   # Local file storage fallback (dev only)
src/
  app/
    layout.tsx, page.tsx          # Root layout, landing page
    (auth)/login|signup|forgot-password|reset-password/
    admin/page.tsx, users/page.tsx
    dashboard/
      page.tsx                    # Dashboard home
      scan/page.tsx               # Resume scanner (REWRITTEN 2026-02-25)
      scan/[id]/page.tsx          # Scan results
      resumes|tailor|cover-letters|jobs|applications|analytics|profile|upgrade/
    api/
      auth/[...nextauth]|signup|forgot-password|reset-password|extension-login/
      resumes/route.ts, [id]/route.ts
      scans/route.ts (ENHANCED 2026-02-25), [id]/route.ts
      enhance/route.ts            # NEW 2026-02-25: AI enhancement
      tailor/route.ts (FIXED 2026-02-25), [id]/route.ts, [id]/download/
      cover-letters|jobs|applications|user/profile|user/account|dashboard/stats/
      admin/users|stats, analytics, payments, webhooks/razorpay, extension/, health, cron/
  components/
    ui/Button|ScoreGauge|DropZone|GlassCard|Input|Badge|Modal|Feedback
    landing|dashboard|scan|tailor|jobs|applications|analytics|layout|graffiti/
    Providers.tsx
  lib/
    ai/claude.ts, prompts.ts
    ats-engine/index|format-analyzer|keyword-analyzer|impact-analyzer|section-analyzer|readability-analyzer|types
    auth/config.ts, admin.ts, extension.ts
    tailoring/index.ts, jd-analyzer.ts, rewriter.ts
    resume-parser/index.ts, pdf-parser.ts, docx-parser.ts, structurer.ts
    storage/s3.ts, local.ts
    email/, matching/, payments/, pdf/, stores/
    db.ts, redis.ts, rate-limit.ts, utils.ts
  hooks/, types/, styles/
```

---

## 5. Database Schema

See `prisma/schema.prisma` for full schema. Key models:

- **User** — id, email, name, tier(FREE|SMART|INTELLIGENCE), subscriptionStatus, razorpay fields
- **Resume** — userId, fileName, fileUrl, rawText, parsedData(JSON), isDefault
- **AtsScan** — resumeId, overallScore, formatScore, keywordScore, impactScore, sectionScore, readabilityScore, gaps(JSON), strengths(JSON), sectionAnalysis(JSON), isATSFriendly, jobDescriptionText?
- **TailoredResume** — resumeId, jobDescription, originalContent(JSON), tailoredContent(JSON), atsScoreBefore, atsScoreAfter, changesSummary(JSON), keywordsAdded(JSON), bulletsRewritten, iterationCount
- **CoverLetter** — resumeId?, company, role, content, tone
- **SavedJob** — title, company, location?, type(FULL_TIME etc), salary?, postedAt?, matchScore?, url?, source(linkedin|naukri|extension|manual)
- **Application** — status(SAVED→APPLYING→APPLIED→VIEWED→INTERVIEWING→OFFERED→REJECTED→WITHDRAWN→ACCEPTED)
- **AnalyticsEvent**, **AdminDailyStats**

### Enums
`Tier: FREE|SMART|INTELLIGENCE`, `SubscriptionStatus: INACTIVE|ACTIVE|PAST_DUE|CANCELLED|PAUSED`

---

## 6. API Routes

### Auth (no auth required)
- `POST /api/auth/signup` — Email/password registration
- `POST /api/auth/forgot-password|reset-password` — Password reset flow
- `POST /api/auth/extension-login` — Chrome extension token

### Resumes (auth required)
- `GET|POST /api/resumes` — List/upload (PDF/DOCX, max 5MB)
- `DELETE|PATCH /api/resumes/[id]`

### Scans (auth required)
- `GET|POST /api/scans` — List/create ATS scan
- `GET /api/scans/[id]` — Get scan results
- FREE: rule-based only. SMART+/Admin: rule-based + Claude AI deep analysis

### Enhancement (INTELLIGENCE/Admin)
- `POST /api/enhance` — `{resumeId, scanId}` → Claude rewrites resume, returns .txt

### Tailoring (SMART+/Admin)
- `POST /api/tailor` — `{resumeId, jobDescription, targetRole?, targetCompany?}`
- `GET|PATCH /api/tailor/[id]`, `GET /api/tailor/[id]/download`

### Cover Letters (SMART+)
- `GET|POST /api/cover-letters`, `DELETE|PATCH /api/cover-letters/[id]`

### Jobs (INTELLIGENCE), Applications, User, Dashboard, Admin, Payments, Extension, Health, Cron
See project structure for full list.

---

## 7. Component Props (CRITICAL — non-standard names)

| Component | Correct Prop | ❌ Wrong (don't use) |
|-----------|-------------|---------------------|
| `Button` | `loading` | `isLoading` |
| `ScoreGauge` | `animate` | `animated` |
| `DropZone` | `onFileAccepted` | `onDrop` |
| `Input` | `icon` | — (new prop) |

Button variants: `primary|glass|danger|ghost`, sizes: `sm|md|lg`
**Note:** `Button` does NOT have an `href` prop. Wrap in `<a>` for links.

### UI Barrel Exports (`src/components/ui/index.ts`)
Components use **default exports**: `export { default as Button } from "./Button"` (not named exports).

---

## 8. Key Library Modules

### src/lib/ai/claude.ts
- `callClaude(system, prompt, options?)` → string response
- `callClaudeJSON<T>(prompt, system?)` → parsed JSON (retry on parse fail)
- Model: `claude-opus-4-6`, maxTokens: 4096, temp: 0 for JSON

### src/lib/ats-engine/index.ts
- `runATSScan(input)` → ATSScanResult
- Weights: Format 20%, Keywords 25%, Impact 25%, Sections 15%, Readability 15%

### src/lib/tailoring/index.ts
- `tailorResume(parsedResume, jobDescription, options?)` → TailorResult
- Max 3 iterations, stops at score ≥ 90
- Returns: `{tailoredContent, atsScoreBefore, atsScoreAfter, keywordsAdded, bulletsRewritten, jdAnalysis}`

### src/lib/resume-parser/index.ts
- `parseResume(buffer, mimeType)` — ⚠️ 2nd arg is mimeType NOT filename
- PDF → pdf-parse, DOCX → mammoth, then Claude AI structuring

### src/lib/storage/s3.ts
- Auto-detects AWS credentials; falls back to local storage if not configured
- `uploadFile, downloadFile, deleteFile, getSignedUrl, generateResumeKey`

### src/lib/utils.ts
- `cn()`, `hasAccess(userTier, requiredTier)`, `formatScore`, `getScoreGrade/Color/Class`
- `TIER_HIERARCHY = {FREE:0, SMART:1, INTELLIGENCE:2}`
- `MAX_FILE_SIZE = 5MB`, `isValidFileType(mime)`

---

## 9. Auth & Authorization

- **Providers:** Google OAuth (primary), Credentials (email/password)
- **Strategy:** JWT (stateless)
- **JWT callback:** Fetches current tier from DB, admin auto-upgrade to INTELLIGENCE
- **Credentials authorize:** Returns `{id, email, name, image, tier, subscriptionStatus}` (cast as `any`)
- **Admin:** emails in `ADMIN_EMAILS` env var get auto-upgraded + bypass rate limits + bypass tier checks

### Route Protection Pattern
```typescript
const session = await auth()
if (!session?.user?.id) return Response('Unauthorized', {status: 401})
const user = await db.user.findUnique({where: {id: session.user.id}})
if (!hasAccess(user.tier, 'SMART')) return Response('Upgrade required', {status: 403})
```

---

## 10. Subscription Tiers

| Feature | FREE | SMART | INTELLIGENCE |
|---------|------|-------|--------------|
| ATS scans/day | 3 | Unlimited | Unlimited |
| AI analysis | ❌ | ✅ | ✅ |
| Enhancement | ❌ | ❌ | ✅ |
| Tailoring | ❌ | 20/mo | Unlimited |
| Cover Letters | ❌ | 10/mo | Unlimited |

---

## 11. ATS Engine Pipeline

```
Resume Text → 5 Rule-based Analyzers (weighted) → Overall Score
  ↓ (if premium)
Claude AI Analysis → finalScore = max(ruleScore, aiScore)
```

Gap types: `missing_keyword|weak_bullet|missing_section|formatting_issue`
Severity: `critical|important|minor`
Grades: 95+=A+, 90+=A, 85+=A-, 80+=B+, 75+=B, 70+=B-, 65+=C+, 60+=C, 55+=C-, 50+=D, <50=F

---

## 12. Rate Limits (in-memory, resets on restart)

| Key | Max | Window |
|-----|-----|--------|
| freeScan | 3 | 1 day |
| smartTailor | 20 | 30 days |
| coverLetter | 10 | 30 days |
| authAttempt | 10 | 15 min |
| passwordReset | 3 | 1 hour |

Admin bypasses all rate limits.

---

## 13. Design System

Dark theme: bg `#0A0A0F`/`#12121A`, accent blue `#4F7CFF`, purple `#7C5CFC`, green `#34D399`, yellow `#FBBF24`, red `#F87171`, text `#F0F0F5`/`#8A8A9A`

Glassmorphism: `bg-bg-glass backdrop-blur-xl border border-white/5 rounded-2xl`

---

## 14. Development

```bash
npm install && npm run db:push && npm run dev  # Start dev
npm run db:studio                               # Prisma GUI
npm run test                                    # Vitest
npm run build                                   # Production build
```

### Admin Test Flow
1. `http://localhost:3000` → Login with Google (`princeofpersiaww2017@gmail.com`)
2. Auto-upgraded to INTELLIGENCE → `/dashboard/scan`
3. Upload resume → Scan → AI analysis → Enhance → Download

---

## 15. Change History

### 2026-03-01 (Vercel deploy fixes + TS fixes)
- `next.config.js` — Removed `output: "standalone"` (incompatible with Vercel)
- `tsconfig.json` — Added `target: "es2017"`
- `vercel.json` — Cron job-feed schedule changed from every 4 hours to daily at 8 AM (`0 8 * * *`)
- `src/components/ui/Input.tsx` — Added `icon` prop support (renders icon inside input with left padding)
- `src/components/ui/index.ts` — Fixed barrel exports to use `default` imports (`export { default as Button }`)
- `src/app/api/auth/signup/route.ts` — Fixed field name: `password` → `hashedPassword` (matches Prisma schema)
- `src/app/api/cover-letters/route.ts` — Fixed `parsedContent` → `parsedData`, fixed `callClaude` signature to `(system, prompt, options)`
- `src/app/api/extension/match-score/route.ts` — Fixed `parsedContent` → `parsedData`
- `src/app/api/jobs/route.ts` — Fixed field names: `jobType` → `type`, `postedDate` → `postedAt`, `skills` → empty array fallback
- `src/app/api/tailor/[id]/download/route.ts` — Fixed: wrap `pdfBuffer` in `new Uint8Array()` for NextResponse
- `src/app/dashboard/page.tsx` — Fixed: `animated` → `animate` prop
- `src/app/dashboard/profile/page.tsx` — Fixed: `isLoading` → `loading`, removed `href` from Button (wrapped in `<a>`)
- `src/app/dashboard/tailor/page.tsx` — Fixed: `onDrop` → `onFileAccepted`, `isLoading` → `loading`, `animated` → `animate`, `handleFileDrop` signature simplified to single `File`
- `src/app/dashboard/upgrade/page.tsx` — Fixed: `isLoading` → `loading`
- `src/app/login/page.tsx` — Fixed: `isLoading` → `loading`
- `src/app/signup/page.tsx` — Fixed: `isLoading` → `loading`
- `src/lib/auth/config.ts` — Credentials authorize now returns `tier` and `subscriptionStatus` in user object
- `src/lib/email/resend.ts` — Fallback placeholder key when `RESEND_API_KEY` not set
- `src/lib/payments/razorpay.ts` — Type fixes with `as any` casts for Razorpay SDK compatibility
- `src/lib/pdf/generator.ts` — Puppeteer import workaround (`as any` cast)
- `src/lib/ai/claude.ts` — Model → `claude-opus-4-6`
- `src/app/api/scans/route.ts` — Richer AI analysis: careerLevel, industryAlignment, writingQualityScore, atsRiskFactors, quickWins, aiSectionFeedback, jobMatchScore, criticalFixes with priority+category
- `src/app/dashboard/scan/page.tsx` — New UI: Career Level, Writing Quality bar, Quick Wins, Critical Fixes, ATS Risk Factors, Section Feedback accordion, Job Match Score

### 2026-02-25
- NEW: `src/lib/storage/local.ts`, `src/app/api/enhance/route.ts`
- FIXED: `parseResume` args (mimeType not filename), tailoring jdAnalysis return, admin bypass on tailor
- MODIFIED: s3.ts (local fallback), auth/config.ts (admin upgrade), scans/route.ts (AI analysis), scan/page.tsx (premium UI)

---

## 16. Known Issues

- **Pre-existing TS errors** — many were fixed (login, signup, profile, tailor, upgrade, jobs, cover-letters, payments, extension). Some may remain in edge cases
- **Local storage** (`public/uploads/`) is publicly accessible — production needs S3 signed URLs
- **Redis not configured** — rate limits in-memory, BullMQ not running
- **Email fails silently** — no Resend key
- **No middleware.ts** — route protection is per-route via `auth()`
- **Cron jobs not running** — need Vercel cron or external scheduler

---

## 17. Deployment

- `output: "standalone"` removed from next.config.js (was incompatible with Vercel). Re-add for Docker deployments.
- Primary target: Vercel. Alt: Docker container (add back `output: "standalone"`).
- Cron: job-feed runs daily at 8 AM UTC, daily-stats runs at midnight UTC
- Production needs: all env vars, S3, Redis (Upstash), Razorpay live keys, Resend, Google OAuth for prod domain, Vercel cron

### Key Prisma Schema Field Names (avoid mismatches)
- `User.hashedPassword` (NOT `password`)
- `Resume.parsedData` (NOT `parsedContent`)
- `SavedJob.type` (NOT `jobType`), `SavedJob.postedAt` (NOT `postedDate`)

*Last updated: 2026-03-01*
