# hiredbymorning

> AI-powered ATS resume scanner, tailoring engine, and job intelligence platform for India's job market.

## Tech Stack

- **Framework**: Next.js 14 (App Router, TypeScript)
- **Database**: PostgreSQL + Prisma ORM
- **Cache/Queue**: Redis + BullMQ
- **AI**: Anthropic Claude API
- **Payments**: Razorpay (subscriptions)
- **Auth**: NextAuth.js v5 (Google OAuth + email/password)
- **Storage**: AWS S3 / Cloudflare R2
- **Email**: Resend
- **Deployment**: Vercel (Mumbai region)
- **Extension**: Chrome Extension (Manifest V3)

## Architecture

```
┌─────────────────────────────────────────────────┐
│                    Frontend                      │
│  Landing Page → Auth → Dashboard → Chrome Ext    │
├─────────────────────────────────────────────────┤
│                  API Routes                      │
│  /api/scans  /api/tailor  /api/jobs  /api/pay   │
├────────────┬────────────┬───────────────────────┤
│  ATS Engine│  Tailoring │  Match Scoring        │
│  5 Analyzers│ JD Analyzer│ Skill/Exp/Edu/KW     │
│  Scoring   │  Rewriter  │  Comparison           │
├────────────┴────────────┴───────────────────────┤
│  PostgreSQL  │  Redis  │  S3/R2  │  Claude API  │
└──────────────┴─────────┴─────────┴──────────────┘
```

## Tier System

| Feature | Free (₹0) | Smart (₹499/mo) | Intelligence (₹1,499/mo) |
|---------|-----------|-----------------|------------------------|
| ATS Scan | 3/day | Unlimited | Unlimited |
| Score Breakdown | ✅ | ✅ | ✅ |
| AI Tailoring | ❌ | 20/month | Unlimited |
| Cover Letters | ❌ | ✅ | ✅ |
| Job Feed | ❌ | ❌ | ✅ |
| Match Scoring | ❌ | ❌ | ✅ |
| Analytics | Basic | Enhanced | Full |
| Chrome Extension | Basic | Full | Full |

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL 15+
- Redis 7+
- Razorpay account (test mode for dev)
- Anthropic API key
- Google OAuth credentials
- Resend account
- AWS S3 or Cloudflare R2 bucket

### 1. Clone & Install

```bash
git clone https://github.com/yourorg/hiredbymorning.git
cd hiredbymorning
npm install
```

### 2. Environment Variables

```bash
cp .env.example .env
# Fill in all values in .env
```

### 3. Database Setup

```bash
# Generate Prisma client
npx prisma generate

# Run migrations
npx prisma migrate dev --name init

# (Optional) Seed with test data
npx prisma db seed
```

### 4. Razorpay Plans

Create two subscription plans in Razorpay Dashboard:

1. **Smart Tailoring**: ₹499/month, billing cycle monthly
2. **Job Intelligence**: ₹1,499/month, billing cycle monthly

Copy the `plan_id` values to your `.env`:
```
RAZORPAY_PLAN_SMART=plan_xxxxxxxxxxxxx
RAZORPAY_PLAN_INTELLIGENCE=plan_xxxxxxxxxxxxx
```

### 5. Webhook Setup

In Razorpay Dashboard → Settings → Webhooks:
- URL: `https://yourdomain.com/api/webhooks/razorpay`
- Events: `subscription.activated`, `subscription.charged`, `subscription.cancelled`, `payment.failed`
- Secret: Copy to `RAZORPAY_WEBHOOK_SECRET` in `.env`

### 6. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Deployment (Vercel)

### 1. Connect Repository

```bash
vercel link
```

### 2. Set Environment Variables

```bash
# Set all env vars from .env.example
vercel env add DATABASE_URL production
vercel env add NEXTAUTH_SECRET production
# ... repeat for all variables
```

### 3. Database

Use one of:
- **Vercel Postgres** (built-in)
- **Supabase** (free tier: 500MB)
- **Neon** (free tier: 512MB)
- **Railway** (pay-as-you-go)

### 4. Redis

Use one of:
- **Upstash** (serverless Redis, free tier: 10K commands/day)
- **Vercel KV** (built-in)
- **Redis Cloud** (free tier: 30MB)

### 5. Storage

Use one of:
- **Cloudflare R2** (10GB free, no egress fees — recommended)
- **AWS S3** (ap-south-1 region for India)
- **Vercel Blob**

### 6. Deploy

```bash
vercel deploy --prod
```

### 7. Post-Deploy Checklist

- [ ] Verify OAuth callback URLs match production domain
- [ ] Test Razorpay webhook connectivity
- [ ] Verify email delivery (check Resend dashboard)
- [ ] Test ATS scan flow end-to-end
- [ ] Verify cron jobs are running (Vercel Dashboard → Crons)
- [ ] Set up Sentry for error monitoring
- [ ] Configure custom domain

## Chrome Extension

### Development

1. Navigate to `chrome://extensions/`
2. Enable "Developer mode"
3. Click "Load unpacked"
4. Select the `extension/` folder

### Building for Production

1. Update `API_BASE` in `background.js` and `popup.js`
2. Generate icon PNGs from `icons/icon.svg` (16, 32, 48, 128px)
3. Zip the extension folder
4. Upload to Chrome Web Store

### Icon Generation

```bash
# Using ImageMagick
for size in 16 32 48 128; do
  convert extension/icons/icon.svg -resize ${size}x${size} extension/icons/icon${size}.png
done
```

## Project Structure

```
hiredbymorning/
├── src/
│   ├── app/
│   │   ├── page.tsx              # Landing page
│   │   ├── layout.tsx            # Root layout
│   │   ├── login/page.tsx        # Login
│   │   ├── signup/page.tsx       # Signup
│   │   ├── admin/                # Admin dashboard
│   │   ├── dashboard/
│   │   │   ├── page.tsx          # Overview
│   │   │   ├── layout.tsx        # Dashboard shell
│   │   │   ├── scan/             # ATS Scanner
│   │   │   ├── tailor/           # Smart Tailoring
│   │   │   ├── jobs/             # Job Feed
│   │   │   ├── applications/     # Application Tracker
│   │   │   ├── analytics/        # Analytics
│   │   │   ├── profile/          # Settings
│   │   │   └── upgrade/          # Billing
│   │   └── api/
│   │       ├── auth/             # NextAuth + extension auth
│   │       ├── scans/            # ATS scanning
│   │       ├── tailor/           # Resume tailoring
│   │       ├── jobs/             # Job feed
│   │       ├── applications/     # Application CRUD
│   │       ├── analytics/        # Analytics data
│   │       ├── cover-letters/    # Cover letter gen
│   │       ├── extension/        # Extension APIs
│   │       ├── payments/         # Razorpay
│   │       ├── webhooks/         # Payment webhooks
│   │       ├── admin/            # Admin APIs
│   │       ├── cron/             # Scheduled jobs
│   │       ├── user/             # User management
│   │       └── dashboard/        # Dashboard data
│   ├── components/
│   │   ├── landing/              # Landing page sections
│   │   ├── graffiti/             # Decorative SVGs
│   │   ├── layout/               # Navbar, Footer
│   │   └── ui/                   # Reusable components
│   ├── lib/
│   │   ├── ai/                   # Claude API + prompts
│   │   ├── ats-engine/           # 5-analyzer scoring engine
│   │   ├── auth/                 # Auth config + helpers
│   │   ├── email/                # Resend + templates
│   │   ├── matching/             # Job match scoring
│   │   ├── payments/             # Razorpay + webhooks
│   │   ├── pdf/                  # Resume PDF generator
│   │   ├── resume-parser/        # PDF/DOCX → JSON
│   │   ├── storage/              # S3/R2 uploads
│   │   ├── tailoring/            # JD analysis + rewriting
│   │   ├── db.ts                 # Prisma client
│   │   ├── redis.ts              # Redis client
│   │   └── utils.ts              # Shared utilities
│   ├── styles/globals.css        # Tailwind + custom styles
│   ├── types/                    # TypeScript types
│   └── middleware.ts             # Auth middleware
├── extension/
│   ├── manifest.json             # Chrome extension manifest
│   ├── background.js             # Service worker
│   ├── content.js                # Content script
│   ├── content.css               # Widget styles
│   ├── popup/                    # Extension popup UI
│   └── icons/                    # Extension icons
├── prisma/schema.prisma          # Database schema
├── vercel.json                   # Deployment config
├── .env.example                  # Environment template
├── tailwind.config.ts            # Tailwind config
└── package.json
```

## Key Design Decisions

1. **Dark Glassmorphism UI**: #0A0A0F base, glass cards with backdrop-blur, gradient accents (#4F7CFF → #06D6A0)
2. **Server Components by default**: Client components only for interactivity
3. **ATS Engine**: 5 parallel analyzers (format, keywords, impact, sections, readability) weighted into final score
4. **Iterative Tailoring**: LLM rewrites resume up to 3x targeting ≥90 ATS score
5. **Extension JWT Auth**: Separate JWT flow for Chrome extension (30-day expiry)
6. **Indian Market Focus**: ₹ pricing, IST timezone, Indian job boards, local terminology

## API Rate Limits

| Endpoint | Free | Smart | Intelligence |
|----------|------|-------|-------------|
| POST /api/scans | 3/day | Unlimited | Unlimited |
| POST /api/tailor | ❌ | 20/month | Unlimited |
| POST /api/cover-letters | ❌ | 10/month | Unlimited |
| GET /api/jobs | ❌ | ❌ | Unlimited |
| POST /api/extension/* | Basic | Full | Full |

## License

Proprietary. All rights reserved.
