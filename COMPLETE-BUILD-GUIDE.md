# hiredbymorning — The Complete Build Guide
## Every single step, click, and command to go from zero to live website

**What you're building:** A SaaS platform where job seekers upload their resume, get an AI-powered ATS score, and get their resume rewritten to match specific jobs. Three pricing tiers: Free (₹0), Smart (₹499/mo), Intelligence (₹1,499/mo).

**Time estimate:** 2-3 hours to get running locally, 1-2 more hours to deploy live.

---

# PART 1: INSTALLING EVERYTHING YOU NEED

---

## Step 1: Install Node.js (5 minutes)

Node.js is what makes your entire app run. Without it, nothing works.

### On Windows:
1. Open your browser, go to **https://nodejs.org**
2. You'll see two green buttons. Click the one that says **"LTS"** (left side) — NOT the one that says "Current"
3. A file like `node-v20.11.0-x64.msi` will download
4. Double-click the downloaded file
5. Click **Next** → Check "I accept the terms" → **Next** → **Next** → **Next** → **Install**
6. Wait for it to finish → Click **Finish**

### On Mac:
1. Go to **https://nodejs.org** → Click the **LTS** button
2. A `.pkg` file downloads. Double-click it
3. Click **Continue** → **Continue** → **Agree** → **Install** → Enter your Mac password → **Install Software**
4. Click **Close**

### Verify it works:
1. **Windows:** Press `Win + R` → type `cmd` → press Enter
2. **Mac:** Press `Cmd + Space` → type `Terminal` → press Enter
3. Type these two commands (press Enter after each):

```
node --version
```
You should see something like `v20.11.0`. If you see "not recognized" or "command not found", restart your computer and try again.

```
npm --version
```
You should see something like `10.2.4`.

---

## Step 2: Install Git (5 minutes)

Git tracks every change you make to your code. It's like an undo button for your entire project.

### On Windows:
1. Go to **https://git-scm.com/download/win**
2. It auto-downloads an `.exe` file. Run it
3. Click **Next** through EVERYTHING (do NOT change any settings, just keep clicking Next)
4. Click **Install** → **Finish**

### On Mac:
1. Open Terminal (`Cmd + Space` → "Terminal")
2. Type: `git --version`
3. If Git isn't installed, Mac will show a popup asking to install "Command Line Tools". Click **Install**
4. Wait 5-10 minutes for it to download

### Verify:
```
git --version
```
Should show `git version 2.xx.x`.

### Set your identity (do this once):
```
git config --global user.name "Your Full Name"
git config --global user.email "youremail@gmail.com"
```

---

## Step 3: Install VS Code (3 minutes)

VS Code is the program where you'll write and edit all your code.

1. Go to **https://code.visualstudio.com**
2. Click the big blue **Download** button
3. Install it (double-click the downloaded file, follow prompts)
4. Open VS Code
5. On the left sidebar, click the **Extensions icon** (looks like 4 squares, 5th icon from top)
6. In the search box at the top, search for and install these one by one (click the blue "Install" button for each):
   - Type `Prisma` → Install the one by "Prisma" (the first result)
   - Type `Tailwind CSS IntelliSense` → Install it
   - Type `ESLint` → Install the one by "Microsoft"
   - Type `Pretty TypeScript Errors` → Install it

---

## Step 4: Install PostgreSQL — Your Database (10 minutes)

Your database stores everything: user accounts, resumes, scan results, subscriptions.

### OPTION A: Neon (EASIEST — free cloud database, no install needed)

This is the simplest option. Your database lives on the internet.

1. Go to **https://neon.tech**
2. Click **Sign Up** → Sign in with Google or GitHub
3. You'll land on the dashboard. Click **Create Project**
4. **Project name:** `hiredbymorning`
5. **Region:** Select **Asia Pacific (Singapore)** (closest to India)
6. Click **Create Project**
7. You'll see a **Connection String** that looks like:
   ```
   postgresql://username:password@ep-xxx-xxx-123456.ap-southeast-1.aws.neon.tech/hiredbymorning?sslmode=require
   ```
8. **COPY THIS ENTIRE STRING** and save it somewhere — this is your `DATABASE_URL`

### OPTION B: Install PostgreSQL locally

1. Go to **https://www.postgresql.org/download/** → Click your OS
2. Download the installer and run it
3. **IMPORTANT:** When it asks for a **password**, type something simple like `postgres123` and **WRITE IT DOWN**
4. Keep the default port: `5432`
5. Click through the rest and finish installation
6. Open a new terminal and type:
   ```
   psql -U postgres
   ```
   Enter your password when asked. You should see `postgres=#`
7. Create your database:
   ```sql
   CREATE DATABASE hiredbymorning;
   ```
8. Type `\q` to exit
9. Your `DATABASE_URL` will be:
   ```
   postgresql://postgres:postgres123@localhost:5432/hiredbymorning
   ```
   (Replace `postgres123` with whatever password you set)

---

# PART 2: SETTING UP THE PROJECT

---

## Step 5: Get the Project Files (2 minutes)

1. Download the `hiredbymorning-complete.zip` file from this conversation
2. **Windows:** Right-click the zip → **Extract All** → Choose your Desktop → **Extract**
3. **Mac:** Double-click the zip file. It auto-extracts.
4. You should now have a folder called `hiredbymorning` on your Desktop

---

## Step 6: Open the Project in VS Code (1 minute)

### Method 1 — From VS Code:
1. Open VS Code
2. Click **File** → **Open Folder** (on Mac: **File** → **Open**)
3. Navigate to your Desktop → Select the `hiredbymorning` folder → Click **Select Folder** / **Open**
4. VS Code might ask "Do you trust the authors?" → Click **Yes, I trust the authors**

### Method 2 — From Terminal:
```
cd ~/Desktop/hiredbymorning
code .
```

You should see all the project folders in the left sidebar of VS Code: `src`, `prisma`, `extension`, `public`, etc.

---

## Step 7: Open the Terminal Inside VS Code (30 seconds)

You'll run all commands from here. This is built into VS Code so you don't need a separate terminal window.

1. In VS Code, press **Ctrl + `** (that's the backtick key, left of the 1 key)
   - On Mac: **Cmd + `**
2. A terminal panel appears at the bottom of VS Code
3. It should show something like: `~/Desktop/hiredbymorning $`

If it shows a different folder, type:
```
cd ~/Desktop/hiredbymorning
```

---

## Step 8: Install All Dependencies (2-3 minutes)

This downloads the ~1,000+ libraries your app needs (React, Next.js, Prisma, etc).

Type this in the VS Code terminal:

```
npm install
```

**What you'll see:** A progress bar and lots of text scrolling. Wait until you see something like:
```
added 847 packages in 45s
```

**If you see errors:**
- Try: `npm install --legacy-peer-deps`
- If that doesn't work: `npm install --force`

**If it says "npm not found":** Close VS Code, restart your computer, reopen VS Code and try again.

---

## Step 9: Create Your Environment File (5 minutes)

The `.env` file contains secret settings your app needs — database passwords, API keys, etc.

### 9a. Copy the example file:

**In the VS Code terminal, type:**
```
cp .env.example .env
```

**On Windows Command Prompt (if `cp` doesn't work):**
```
copy .env.example .env
```

### 9b. Open and edit the .env file:

1. In VS Code's left sidebar, click on the `.env` file to open it
   - If you can't see it, click **View** → **Explorer** (or press `Ctrl/Cmd + Shift + E`)
   - `.env` files are sometimes hidden. Click the **...** menu in the Explorer → make sure "Show Hidden Files" or similar is checked
2. Edit the file. **Replace the contents with this** (fill in your actual values):

```env
# ====== DATABASE ======
# Paste your database URL from Step 4:
DATABASE_URL=postgresql://postgres:postgres123@localhost:5432/hiredbymorning

# ====== AUTH ======
# We'll generate this in the next step:
NEXTAUTH_SECRET=REPLACE_ME
NEXTAUTH_URL=http://localhost:3000

# ====== AI (add after Step 14) ======
ANTHROPIC_API_KEY=

# ====== LEAVE THESE EMPTY FOR NOW ======
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
REDIS_URL=
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
AWS_S3_BUCKET=
AWS_REGION=ap-south-1
AWS_S3_ENDPOINT=
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
RAZORPAY_WEBHOOK_SECRET=
RAZORPAY_PLAN_SMART=
RAZORPAY_PLAN_INTELLIGENCE=
NEXT_PUBLIC_RAZORPAY_KEY_ID=
RESEND_API_KEY=
EMAIL_FROM=hello@hiredbymorning.com
SENTRY_DSN=
NEXT_PUBLIC_SENTRY_DSN=

# ====== ADMIN & CRON ======
ADMIN_EMAILS=your@email.com
CRON_SECRET=my-cron-secret-123

# ====== APP ======
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 9c. Generate the NEXTAUTH_SECRET:

In the VS Code terminal, type:
```
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

This prints a long random string like `a3f8b2c1d4e5f6...`. **Copy that entire string.**

Go back to your `.env` file and replace `REPLACE_ME` with it:
```
NEXTAUTH_SECRET=a3f8b2c1d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0
```

### 9d. Save the file:
Press **Ctrl + S** (or **Cmd + S** on Mac).

---

## Step 10: Set Up the Database Tables (1 minute)

Prisma reads your schema file and creates all the tables.

**Run these two commands one at a time:**

```
npx prisma generate
```
Wait for it to finish. You'll see: `✔ Generated Prisma Client`

```
npx prisma db push
```
Wait for it. You'll see: `🚀 Your database is now in sync with your Prisma schema.`

**If you see an error about connecting to the database:**
- Check that your `DATABASE_URL` in `.env` is correct
- If using local PostgreSQL, make sure it's running:
  - Windows: Search for "Services" in Start menu → Find "PostgreSQL" → Make sure it says "Running"
  - Mac: `brew services list` or check Activity Monitor for "postgres"

---

## Step 11: Seed Test Data — Optional but Recommended (30 seconds)

This creates 3 test accounts so you can log in immediately:

```
npx tsx prisma/seed.ts
```

You'll see:
```
✅ Seed complete
  - 3 users created
  - 1 resume created
  - 10 scans created
  - 7 applications created
```

**Test accounts created:**
| Email | Password | Tier |
|---|---|---|
| `free@test.com` | `test1234` | Free |
| `smart@test.com` | `test1234` | Smart Tailoring |
| `intel@test.com` | `test1234` | Job Intelligence |

---

## Step 12: Start Your App! (30 seconds)

This is the moment! Type:

```
npm run dev
```

**You'll see:**
```
▲ Next.js 14.x.x
- Local:        http://localhost:3000
- Environments: .env
✓ Ready in 3.2s
```

**Open your browser** and go to: **http://localhost:3000**

🎉 **You should see the landing page** with the dark glassmorphism design, gradient text "hiredbymorning", pricing cards, testimonials, and everything.

### First things to try:
1. Scroll through the landing page — see Hero, Features, How It Works, Pricing, FAQ
2. Click **"Get Started Free"** — goes to signup page
3. Click **"Login"** — try logging in with `free@test.com` / `test1234`
4. You'll land on the **Dashboard** — explore the sidebar: Overview, My Resumes, ATS Scanner, etc.

---

# PART 3: EXPLORING YOUR APP

---

## Step 13: Browse Your Database (optional, very useful)

While `npm run dev` is running, open a **new terminal tab** in VS Code:
- Click the **+** icon in the terminal panel, or press **Ctrl + Shift + `**

Type:
```
npx prisma studio
```

This opens **http://localhost:5555** in your browser — a visual database browser. You can:
- Click on **User** to see all user accounts
- Click on **AtsScan** to see scan results
- Click on **Application** to see tracked job applications
- Add, edit, or delete any record

---

## Step 14: Get Your Anthropic API Key — For AI Features (5 minutes)

Without this, the ATS scanning still works (it's rule-based), but AI tailoring and cover letter generation won't.

1. Go to **https://console.anthropic.com**
2. Click **Sign Up** (or Log In if you already have an account)
3. Verify your email if needed
4. Once logged in, click **API Keys** in the left sidebar
5. Click **Create Key**
6. Give it a name like `hiredbymorning`
7. **COPY the key** — it starts with `sk-ant-api03-...` — you can ONLY see it once
8. Open your `.env` file in VS Code
9. Paste it:
   ```
   ANTHROPIC_API_KEY=sk-ant-api03-your-actual-key-here
   ```
10. Save the file (**Ctrl + S**)
11. Go to the terminal running `npm run dev` and press **Ctrl + C** to stop it
12. Type `npm run dev` again to restart with the new key

> **Cost:** Anthropic gives ~$5 free credit. Each resume tailoring costs about ₹1-4 ($0.01-0.05). That's roughly 100-500 free tailoring operations.

---

# PART 4: SETTING UP PAYMENT PROCESSING (Razorpay)

This is what lets users pay ₹499/mo or ₹1,499/mo. Skip this if you just want to test the free tier.

---

## Step 15: Create Razorpay Account (10 minutes)

1. Go to **https://dashboard.razorpay.com/signup**
2. Fill in: Email, Password, Phone Number
3. Click **Sign Up** → Verify your email and phone
4. **Important:** Toggle to **Test Mode** at the top of the dashboard (it says "Test" in orange)
5. Go to **Settings** → **API Keys** (in the left sidebar)
6. Click **Generate Test Key**
7. You'll see:
   - **Key Id:** `rzp_test_xxxxxxxxxxxx`
   - **Key Secret:** `xxxxxxxxxxxxxxxxxxxxxxxx`
8. **Copy both** and put them in `.env`:
   ```
   RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxx
   RAZORPAY_KEY_SECRET=xxxxxxxxxxxxxxxxxxxxxxxx
   NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxx
   ```

## Step 16: Create Subscription Plans in Razorpay (5 minutes)

1. In Razorpay Dashboard, go to **Plans** (left sidebar, under "Subscriptions")
2. Click **Create Plan**
3. **Plan 1 — Smart Tailoring:**
   - Plan Name: `Smart Tailoring`
   - Amount: `499`
   - Currency: `INR`
   - Period: `monthly`
   - Click **Create**
   - You'll get a Plan ID like `plan_Nxxxxxxxxx` — **copy it**
4. Click **Create Plan** again
5. **Plan 2 — Job Intelligence:**
   - Plan Name: `Job Intelligence`
   - Amount: `1499`
   - Currency: `INR`
   - Period: `monthly`
   - Click **Create**
   - Copy the Plan ID
6. Put them in `.env`:
   ```
   RAZORPAY_PLAN_SMART=plan_Nxxxxxxxxx
   RAZORPAY_PLAN_INTELLIGENCE=plan_Nyyyyyyyyy
   ```

## Step 17: Set Up Razorpay Webhook (3 minutes)

Webhooks let Razorpay tell your app when a payment succeeds or fails.

1. In Razorpay Dashboard → **Settings** → **Webhooks**
2. Click **Add New Webhook**
3. **Webhook URL:** `https://yourdomain.com/api/webhooks/razorpay`
   - For local testing, you'll need a tunnel (we'll cover this in deployment)
   - For now, skip and add later when deploying
4. **Secret:** Type any password, like `whsec_razorpay123` — copy it
5. **Active Events:** Check these:
   - `subscription.activated`
   - `subscription.charged`
   - `subscription.cancelled`
   - `subscription.paused`
   - `payment.failed`
6. Click **Create Webhook**
7. Put the secret in `.env`:
   ```
   RAZORPAY_WEBHOOK_SECRET=whsec_razorpay123
   ```

---

# PART 5: SETTING UP GOOGLE LOGIN

Skip this section if email/password login is enough for now.

---

## Step 18: Create Google OAuth Credentials (10 minutes)

1. Go to **https://console.cloud.google.com**
2. Sign in with your Google account
3. At the very top, you'll see a project dropdown. Click it → **New Project**
4. **Project name:** `hiredbymorning` → Click **Create**
5. Make sure this project is selected in the top dropdown
6. In the left sidebar, go to **APIs & Services** → **OAuth consent screen**
7. Select **External** → Click **Create**
8. Fill in:
   - **App name:** `hiredbymorning`
   - **User support email:** Your email
   - **Developer contact email:** Your email
   - Leave everything else empty
   - Click **Save and Continue** through all steps → **Back to Dashboard**
9. Now go to **APIs & Services** → **Credentials** (in the left sidebar)
10. Click **Create Credentials** → **OAuth Client ID**
11. **Application type:** `Web application`
12. **Name:** `hiredbymorning`
13. Under **Authorized redirect URIs**, click **+ ADD URI** and enter:
    ```
    http://localhost:3000/api/auth/callback/google
    ```
14. Click **Create**
15. A popup shows your **Client ID** and **Client Secret** — **copy both**
16. Put them in `.env`:
    ```
    GOOGLE_CLIENT_ID=123456789-xxxxx.apps.googleusercontent.com
    GOOGLE_CLIENT_SECRET=GOCSPX-xxxxxxxxxxxx
    ```
17. Restart your dev server: `Ctrl+C` then `npm run dev`

Now the "Continue with Google" button on login/signup will work.

---

# PART 6: SETTING UP FILE STORAGE (Cloudflare R2)

This lets users upload resume PDF/DOCX files that get stored permanently. Skip if just testing.

---

## Step 19: Set Up Cloudflare R2 (10 minutes)

Cloudflare R2 is S3-compatible storage with free egress (you don't pay for downloads).

1. Go to **https://dash.cloudflare.com** → Sign up (free)
2. Verify your email
3. In the left sidebar, click **R2 Object Storage**
4. Click **Create bucket**
5. **Bucket name:** `hiredbymorning-uploads`
6. **Location:** Select **Asia Pacific** → Click **Create bucket**
7. Go back to **R2** → Click **Manage R2 API Tokens** (top right area)
8. Click **Create API token**
9. **Token name:** `hiredbymorning`
10. **Permissions:** Select **Object Read & Write**
11. **Specify bucket(s):** Select `hiredbymorning-uploads`
12. Click **Create API Token**
13. You'll see:
    - **Access Key ID:** Copy it
    - **Secret Access Key:** Copy it (shown only once!)
    - **Endpoint URL:** Something like `https://xxxxxxxxx.r2.cloudflarestorage.com`
14. Put them in `.env`:
    ```
    AWS_ACCESS_KEY_ID=your-access-key-id
    AWS_SECRET_ACCESS_KEY=your-secret-access-key
    AWS_S3_BUCKET=hiredbymorning-uploads
    AWS_S3_ENDPOINT=https://xxxxxxxxx.r2.cloudflarestorage.com
    AWS_REGION=auto
    ```

---

# PART 7: SETTING UP EMAIL (Resend)

This sends welcome emails, scan results, payment alerts, etc. Skip if not needed yet.

---

## Step 20: Set Up Resend (5 minutes)

1. Go to **https://resend.com** → Click **Sign Up** → Sign in with GitHub or Google
2. You'll land on the dashboard
3. Click **API Keys** in the left sidebar
4. Click **Create API Key**
5. **Name:** `hiredbymorning` → **Permission:** Full Access → **Create**
6. Copy the API key (starts with `re_...`)
7. Put it in `.env`:
   ```
   RESEND_API_KEY=re_xxxxxxxxxxxx
   EMAIL_FROM=hello@hiredbymorning.com
   ```

> **Note:** Free tier = 100 emails/day, 3,000/month. For production with a custom domain, you'll need to verify your domain in Resend's settings.

---

# PART 8: DEPLOYING TO THE INTERNET

---

## Step 21: Push Your Code to GitHub (5 minutes)

1. Go to **https://github.com** → Sign up / Log in
2. Click the **+** icon (top right) → **New repository**
3. **Repository name:** `hiredbymorning`
4. **Private** (keep your code private)
5. Do NOT check "Add a README" (you already have one)
6. Click **Create repository**
7. GitHub shows you commands. In your VS Code terminal, type:

```
git init
git add .
git commit -m "Initial commit - hiredbymorning complete project"
git branch -M main
git remote add origin https://github.com/YOURUSERNAME/hiredbymorning.git
git push -u origin main
```

Replace `YOURUSERNAME` with your actual GitHub username.

GitHub will ask for your credentials. Enter your GitHub username and a **Personal Access Token** (not your password):
- Go to **GitHub → Settings → Developer Settings → Personal Access Tokens → Tokens (classic) → Generate new token**
- Check **repo** scope → Generate → Copy the token and use it as your password

---

## Step 22: Deploy to Vercel (10 minutes)

Vercel is where your website will live. It's free for personal projects.

1. Go to **https://vercel.com** → Click **Sign Up** → **Continue with GitHub**
2. Authorize Vercel to access your GitHub
3. You'll see your dashboard. Click **Add New** → **Project**
4. Find `hiredbymorning` in the repository list → Click **Import**
5. **Framework Preset:** Should auto-detect as **Next.js** ✓
6. **Root Directory:** Leave as `./` ✓
7. Click **Environment Variables** to expand it
8. Now add EVERY variable from your `.env` file, one by one:
   - **Key:** `DATABASE_URL` → **Value:** Your Neon database URL
   - **Key:** `NEXTAUTH_SECRET` → **Value:** Your secret string
   - **Key:** `NEXTAUTH_URL` → **Value:** `https://hiredbymorning.vercel.app` (or your custom domain later)
   - **Key:** `ANTHROPIC_API_KEY` → **Value:** Your Anthropic key
   - **Key:** `NEXT_PUBLIC_APP_URL` → **Value:** `https://hiredbymorning.vercel.app`
   - Continue for ALL keys that have values...

   > **Tip:** You can click "Import .env" if Vercel offers it, or add them manually one by one.

9. Click **Deploy**
10. Wait 2-3 minutes. Vercel builds your app.
11. When it says **"Congratulations!"** with confetti 🎉, your site is live!
12. Click **Visit** to see it at `https://hiredbymorning.vercel.app`

### After deployment — Update URLs:
1. Go to Vercel Dashboard → Your project → **Settings** → **Environment Variables**
2. Update:
   - `NEXTAUTH_URL` = `https://hiredbymorning.vercel.app`
   - `NEXT_PUBLIC_APP_URL` = `https://hiredbymorning.vercel.app`
3. Go to **Deployments** → Click the three dots on the latest → **Redeploy**

### Add a custom domain (optional):
1. In Vercel → Your project → **Settings** → **Domains**
2. Type your domain: `hiredbymorning.com` → Click **Add**
3. Vercel gives you DNS records. Go to your domain registrar (GoDaddy, Namecheap, etc) and add them.
4. Wait 10-30 minutes for DNS propagation.
5. Update `NEXTAUTH_URL` and `NEXT_PUBLIC_APP_URL` to `https://hiredbymorning.com`

---

## Step 23: Update Google OAuth for Production (2 minutes)

If you set up Google Login:
1. Go to **https://console.cloud.google.com** → Your project → **APIs & Services** → **Credentials**
2. Click your OAuth Client ID
3. Under **Authorized redirect URIs**, add:
   ```
   https://hiredbymorning.vercel.app/api/auth/callback/google
   ```
   (Or your custom domain)
4. Click **Save**

---

## Step 24: Set Up Razorpay Webhook for Production (2 minutes)

1. Go to Razorpay Dashboard → **Settings** → **Webhooks**
2. Edit your webhook (or create a new one)
3. Change the URL to:
   ```
   https://hiredbymorning.vercel.app/api/webhooks/razorpay
   ```
4. Save

---

## Step 25: Switch Razorpay to Live Mode (when ready for real payments)

1. Complete Razorpay's KYC verification (they'll ask for business documents)
2. Toggle from **Test Mode** to **Live Mode** in the dashboard
3. Generate new **Live API Keys** (Settings → API Keys)
4. Create new **Live Plans** with the same amounts
5. Update ALL Razorpay variables in Vercel's Environment Variables
6. Redeploy

---

# PART 9: BUILDING THE CHROME EXTENSION

---

## Step 26: Generate Extension Icons (5 minutes)

The extension needs PNG icons in 4 sizes. The SVG source is in `extension/icons/icon.svg`.

### On Mac/Linux:
```bash
# Install ImageMagick if needed
brew install imagemagick  # Mac
# sudo apt install imagemagick  # Linux

# Generate PNGs
cd extension/icons
convert icon.svg -resize 16x16 icon16.png
convert icon.svg -resize 32x32 icon32.png
convert icon.svg -resize 48x48 icon48.png
convert icon.svg -resize 128x128 icon128.png
```

### On Windows (or any OS — easy method):
1. Go to **https://svgtopng.com**
2. Upload `extension/icons/icon.svg`
3. Download as PNG
4. Go to **https://www.iloveimg.com/resize-image**
5. Resize to 16x16, 32x32, 48x48, 128x128 — save each

Place all four PNGs in `extension/icons/`.

---

## Step 27: Load the Extension in Chrome (3 minutes)

1. Open Chrome
2. Type `chrome://extensions` in the address bar → Press Enter
3. Toggle **Developer mode** ON (top right switch)
4. Click **Load unpacked**
5. Navigate to your project's `extension` folder → Select it → Click **Select Folder**
6. The extension appears in your extensions list!
7. Click the puzzle icon in Chrome's toolbar → Pin "hiredbymorning"
8. Click the extension icon → Log in with your account credentials

### Testing the extension:
1. Go to **https://www.linkedin.com/jobs** (or any job listing on Naukri, Indeed)
2. Open a job listing
3. The extension should detect the job description
4. Click the extension icon to see the match score

---

# PART 10: EVERYDAY DEVELOPMENT TASKS

---

## How to make changes to your app:

1. Open the project in VS Code
2. Open the VS Code terminal: **Ctrl + `**
3. Start the dev server: `npm run dev`
4. Make your changes to any file
5. Save the file → Browser auto-refreshes with your changes
6. When done, commit your changes:
   ```
   git add .
   git commit -m "Description of what you changed"
   git push
   ```
7. Vercel auto-deploys when you push to GitHub

## How to update the database schema:

1. Edit `prisma/schema.prisma`
2. Run: `npx prisma db push`
3. Run: `npx prisma generate`
4. Restart `npm run dev`

## How to view your database:

```
npx prisma studio
```
Opens at http://localhost:5555

## How to run tests:

```
npm run test
```

## How to check for code errors:

```
npm run lint
```

## How to completely reset everything:

```bash
# Stop the server (Ctrl+C)
rm -rf node_modules .next
npm install
npx prisma generate
npx prisma db push --force-reset  # WARNING: deletes all data!
npx tsx prisma/seed.ts             # Re-create test data
npm run dev
```

---

# PART 11: TROUBLESHOOTING — COMMON PROBLEMS AND FIXES

---

## "Module not found" or import errors
```
npm install
npx prisma generate
```

## "Can't reach database server"
- Check PostgreSQL is running
- Check `DATABASE_URL` in `.env` is exactly right (watch for typos in the password)
- For Neon: make sure the connection string includes `?sslmode=require`

## Page shows a 500 error
Check the terminal running `npm run dev` — the actual error message is there.

## "Port 3000 already in use"
```bash
# Mac/Linux — find and kill the process:
lsof -i :3000
kill -9 THE_PID_NUMBER

# Or use a different port:
PORT=3001 npm run dev
```

## Login doesn't work / stuck on login page
- Check `NEXTAUTH_SECRET` is set in `.env`
- Check `NEXTAUTH_URL` matches your actual URL (http://localhost:3000 for local dev)

## Google Login says "redirect_uri_mismatch"
- Go to Google Cloud Console → Credentials → Your OAuth Client
- Make sure the redirect URI EXACTLY matches: `http://localhost:3000/api/auth/callback/google`

## Tailoring / Cover Letters give an error
- Check `ANTHROPIC_API_KEY` is set and valid
- Check you have credit remaining at https://console.anthropic.com

## Vercel build fails
- Go to Vercel Dashboard → Deployments → Click the failed deployment → **View Build Logs**
- Common fix: make sure ALL environment variables are set in Vercel

---

# PART 12: FILE STRUCTURE REFERENCE

Here's what every important file/folder does:

```
hiredbymorning/
├── .env                          ← Your secret settings (NEVER commit this to Git)
├── .env.example                  ← Template for .env (safe to commit)
├── package.json                  ← List of all libraries + npm scripts
├── prisma/
│   ├── schema.prisma             ← Your ENTIRE database structure
│   └── seed.ts                   ← Script to create test data
├── extension/                    ← Chrome extension (separate from web app)
│   ├── manifest.json             ← Extension config
│   ├── background.js             ← Runs in background, listens for job pages
│   ├── content.js                ← Injected into job listing pages
│   └── popup/                    ← What you see when clicking the extension icon
├── src/
│   ├── app/
│   │   ├── page.tsx              ← Landing page (what visitors see at /)
│   │   ├── layout.tsx            ← Root layout (applies to ALL pages)
│   │   ├── login/page.tsx        ← Login page
│   │   ├── signup/page.tsx       ← Signup page
│   │   ├── dashboard/
│   │   │   ├── page.tsx          ← Dashboard home (after login)
│   │   │   ├── layout.tsx        ← Sidebar + layout for all dashboard pages
│   │   │   ├── scan/page.tsx     ← ATS Scanner page
│   │   │   ├── tailor/page.tsx   ← Resume tailoring page
│   │   │   └── ...               ← Other dashboard pages
│   │   └── api/                  ← Backend logic (handles form submissions, etc)
│   │       ├── auth/             ← Login, signup, password reset APIs
│   │       ├── scans/            ← Resume scanning API
│   │       ├── tailor/           ← Resume tailoring API
│   │       ├── payments/         ← Razorpay payment APIs
│   │       └── ...               ← Other APIs
│   ├── components/               ← Reusable UI pieces
│   │   ├── ui/                   ← Buttons, inputs, modals, toasts
│   │   ├── landing/              ← Landing page sections
│   │   └── graffiti/             ← SVG background decorations
│   ├── lib/                      ← Core business logic
│   │   ├── ats-engine/           ← 5 analyzers that score resumes
│   │   ├── tailoring/            ← AI-powered resume rewriting
│   │   ├── matching/             ← Job match scoring algorithm
│   │   ├── payments/             ← Razorpay integration
│   │   ├── email/                ← Email templates + Resend integration
│   │   ├── ai/                   ← Claude API client + prompts
│   │   └── db.ts                 ← Database connection
│   ├── hooks/                    ← Custom React hooks
│   └── types/                    ← TypeScript type definitions
├── Dockerfile                    ← For Docker deployment
├── docker-compose.yml            ← Local dev with Docker
└── vercel.json                   ← Vercel deployment config
```

---

# QUICK REFERENCE CARD

| Task | Command |
|---|---|
| Start dev server | `npm run dev` |
| Stop dev server | `Ctrl + C` |
| Install libraries | `npm install` |
| Update database | `npx prisma db push` |
| Browse database | `npx prisma studio` |
| Run tests | `npm run test` |
| Check for errors | `npm run lint` |
| Seed test data | `npx tsx prisma/seed.ts` |
| Push to GitHub | `git add . && git commit -m "message" && git push` |
| Reset everything | Delete `node_modules` + `.next`, then `npm install` |

| URL | What it is |
|---|---|
| http://localhost:3000 | Your app |
| http://localhost:5555 | Database browser (Prisma Studio) |
| https://vercel.com | Your deployment dashboard |
| https://dashboard.razorpay.com | Payment dashboard |
| https://console.anthropic.com | AI API dashboard |
| https://neon.tech | Database dashboard (if using Neon) |

---

*You've got this. Start with Parts 1-3 to get it running, then add services one at a time. Every feature works independently — you don't need everything set up to start.*
