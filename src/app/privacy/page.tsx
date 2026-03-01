import Link from "next/link";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy — hiredbymorning",
  description: "How we collect, use, and protect your data at hiredbymorning.",
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-[#0A0A0F]">
      <nav className="border-b border-white/5 bg-white/[0.02]">
        <div className="max-w-3xl mx-auto px-6 py-4">
          <Link href="/" className="text-lg font-bold bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent">
            hiredbymorning
          </Link>
        </div>
      </nav>

      <div className="max-w-3xl mx-auto px-6 py-12">
        <h1 className="text-3xl font-bold text-slate-100 mb-2">Privacy Policy</h1>
        <p className="text-sm text-slate-500 mb-10">Last updated: February 2026</p>

        <div className="prose-custom space-y-8 text-sm text-slate-300 leading-relaxed">
          <section>
            <h2 className="text-lg font-semibold text-slate-100 mb-3">1. Information We Collect</h2>
            <p>When you use hiredbymorning, we collect information you provide directly, including your name, email address, resume files, and job descriptions you input for analysis. We also collect usage data such as scan scores, tailoring history, and application tracking data to power your dashboard analytics.</p>
            <p className="mt-3">We automatically collect device information, IP addresses, and browser type for security and performance optimization. We use cookies for authentication and session management.</p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-100 mb-3">2. How We Use Your Data</h2>
            <p>Your data is used to provide and improve our services: scanning resumes for ATS compatibility, tailoring content to job descriptions, generating cover letters, tracking applications, and providing analytics. We use anonymized, aggregate data to improve our AI models and scoring algorithms.</p>
            <p className="mt-3">We will never sell your personal information or resume data to third parties. We do not use your data for advertising.</p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-100 mb-3">3. AI Processing</h2>
            <p>Your resume and job description data is processed by AI models (Anthropic Claude) to provide tailoring and analysis services. This data is sent to Anthropic&apos;s API for processing and is subject to Anthropic&apos;s data usage policies. We do not use your data to train AI models.</p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-100 mb-3">4. Data Storage & Security</h2>
            <p>Your data is stored on encrypted servers hosted in India (Mumbai region). Resume files are stored in encrypted cloud storage (AWS S3 / Cloudflare R2). Passwords are hashed using bcrypt with salt rounds. All data transmission is encrypted via TLS/HTTPS.</p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-100 mb-3">5. Data Retention</h2>
            <p>We retain your account data and scan history for as long as your account is active. You can delete all your data at any time from your Profile settings. Upon account deletion, all personal data, resumes, scans, and tailored documents are permanently removed within 30 days.</p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-100 mb-3">6. Third-Party Services</h2>
            <p>We use the following third-party services: Razorpay (payments), Resend (transactional emails), Google (OAuth authentication), Anthropic (AI processing), and Vercel (hosting). Each service has its own privacy policy governing your data.</p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-100 mb-3">7. Chrome Extension</h2>
            <p>Our Chrome extension reads job descriptions on supported job sites (LinkedIn, Naukri, Indeed, Glassdoor) to provide match scores. This data is processed locally and via our API. The extension does not track browsing history outside of job sites, and only activates on supported domains.</p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-100 mb-3">8. Your Rights</h2>
            <p>You have the right to access, correct, export, or delete your personal data at any time. You can exercise these rights through your account settings or by contacting us at privacy@hiredbymorning.com. We respond to all requests within 30 days.</p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-100 mb-3">9. Changes</h2>
            <p>We may update this policy from time to time. Material changes will be communicated via email and an in-app notification. Your continued use of the service constitutes acceptance of the updated policy.</p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-100 mb-3">10. Contact</h2>
            <p>For privacy-related questions or concerns, contact us at <a href="mailto:privacy@hiredbymorning.com" className="text-blue-400 hover:underline">privacy@hiredbymorning.com</a>.</p>
          </section>
        </div>
      </div>
    </div>
  );
}
