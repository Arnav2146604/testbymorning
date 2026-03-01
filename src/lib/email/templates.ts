/**
 * Email Templates
 * HTML email templates for transactional emails sent via Resend.
 */

const BASE_STYLE = `
  body { margin: 0; padding: 0; background: #0A0A0F; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; }
  .container { max-width: 560px; margin: 0 auto; padding: 40px 24px; }
  .card { background: #12121A; border: 1px solid rgba(255,255,255,0.06); border-radius: 16px; padding: 32px; }
  .logo { text-align: center; margin-bottom: 24px; }
  .logo span { font-size: 20px; font-weight: 700; background: linear-gradient(135deg, #4F7CFF, #06D6A0); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
  h1 { color: #F1F5F9; font-size: 22px; margin: 0 0 8px; }
  h2 { color: #F1F5F9; font-size: 18px; margin: 0 0 8px; }
  p { color: #94A3B8; font-size: 14px; line-height: 1.6; margin: 0 0 16px; }
  .btn { display: inline-block; background: linear-gradient(135deg, #4F7CFF, #3B5BDB); color: white !important; text-decoration: none; padding: 12px 28px; border-radius: 8px; font-weight: 600; font-size: 14px; }
  .divider { height: 1px; background: rgba(255,255,255,0.06); margin: 24px 0; }
  .footer { text-align: center; margin-top: 24px; }
  .footer p { color: #475569; font-size: 12px; }
  .highlight { color: #4F7CFF; font-weight: 600; }
  .score { font-size: 36px; font-weight: 800; text-align: center; margin: 16px 0; }
  .score-green { color: #34D399; }
  .score-blue { color: #4F7CFF; }
  .score-yellow { color: #FBBF24; }
  .score-red { color: #F87171; }
  .stat { display: inline-block; text-align: center; padding: 12px 16px; }
  .stat-num { font-size: 24px; font-weight: 700; color: #F1F5F9; }
  .stat-label { font-size: 11px; color: #64748B; text-transform: uppercase; letter-spacing: 0.5px; }
`;

function wrap(content: string): string {
  return `<!DOCTYPE html>
<html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width"><style>${BASE_STYLE}</style></head>
<body><div class="container">${content}</div></body></html>`;
}

export function welcomeEmail(name: string): { subject: string; html: string } {
  return {
    subject: "Welcome to hiredbymorning! 🚀",
    html: wrap(`
      <div class="card">
        <div class="logo"><span>hiredbymorning</span></div>
        <h1>Welcome, ${name || "there"}! 👋</h1>
        <p>You're now part of a community of ambitious job seekers who refuse to leave their career to chance.</p>
        <p>Here's what you can do right now:</p>
        <p>
          <strong style="color:#F1F5F9">1. Scan your resume</strong> — Get an instant ATS compatibility score with detailed feedback.<br><br>
          <strong style="color:#F1F5F9">2. See what's missing</strong> — Our AI identifies gaps, weak bullets, and formatting issues.<br><br>
          <strong style="color:#F1F5F9">3. Fix it in seconds</strong> — Upgrade to Smart Tailoring to auto-rewrite your resume for any JD.
        </p>
        <div class="divider"></div>
        <p style="text-align:center">
          <a href="https://hiredbymorning.com/dashboard/scan" class="btn">Scan Your Resume Free →</a>
        </p>
      </div>
      <div class="footer">
        <p>hiredbymorning · Built for India's job seekers</p>
      </div>
    `),
  };
}

export function scanCompleteEmail(
  name: string,
  score: number,
  fileName: string
): { subject: string; html: string } {
  const scoreClass = score >= 85 ? "score-green" : score >= 70 ? "score-blue" : score >= 50 ? "score-yellow" : "score-red";
  const emoji = score >= 85 ? "🎉" : score >= 70 ? "👍" : score >= 50 ? "⚠️" : "🔧";

  return {
    subject: `Your ATS Score: ${score}/100 ${emoji}`,
    html: wrap(`
      <div class="card">
        <div class="logo"><span>hiredbymorning</span></div>
        <h2>Scan Complete for ${fileName}</h2>
        <div class="score ${scoreClass}">${score}/100</div>
        <p style="text-align:center">
          ${score >= 85 ? "Excellent! Your resume is highly ATS-compatible." :
            score >= 70 ? "Good score! A few tweaks could push you higher." :
            score >= 50 ? "Your resume needs some work to pass ATS filters." :
            "Your resume has significant ATS issues that need fixing."}
        </p>
        <div class="divider"></div>
        <p style="text-align:center">
          <a href="https://hiredbymorning.com/dashboard" class="btn">View Full Report →</a>
        </p>
        ${score < 85 ? `<p style="text-align:center;margin-top:16px"><a href="https://hiredbymorning.com/dashboard/tailor" style="color:#06D6A0;font-size:13px">Or tailor it with AI →</a></p>` : ""}
      </div>
      <div class="footer">
        <p>hiredbymorning · Your career, optimized.</p>
      </div>
    `),
  };
}

export function subscriptionActivatedEmail(
  name: string,
  plan: string
): { subject: string; html: string } {
  const planName = plan === "INTELLIGENCE" ? "Job Intelligence" : "Smart Tailoring";
  const price = plan === "INTELLIGENCE" ? "₹1,499" : "₹499";

  return {
    subject: `${planName} activated! 🎯`,
    html: wrap(`
      <div class="card">
        <div class="logo"><span>hiredbymorning</span></div>
        <h1>${planName} is live! 🎉</h1>
        <p>Hey ${name || "there"}, your <span class="highlight">${planName}</span> subscription (${price}/mo) is now active.</p>
        <p>You now have access to:</p>
        <p>
          ${plan === "INTELLIGENCE" ? `
            ✅ Everything in Smart Tailoring<br>
            ✅ AI job matching across 50+ sites<br>
            ✅ Auto-application tracking<br>
            ✅ Advanced analytics & insights<br>
            ✅ Priority Chrome extension features
          ` : `
            ✅ AI resume tailoring for any JD<br>
            ✅ Up to 20 tailored resumes/month<br>
            ✅ Cover letter generation<br>
            ✅ Keyword optimization<br>
            ✅ Chrome extension access
          `}
        </p>
        <div class="divider"></div>
        <p style="text-align:center">
          <a href="https://hiredbymorning.com/dashboard" class="btn">Start Using ${planName} →</a>
        </p>
      </div>
      <div class="footer">
        <p>hiredbymorning · Your career, accelerated.</p>
      </div>
    `),
  };
}

export function paymentFailedEmail(
  name: string,
  plan: string
): { subject: string; html: string } {
  return {
    subject: "Payment failed — action needed",
    html: wrap(`
      <div class="card">
        <div class="logo"><span>hiredbymorning</span></div>
        <h2>Payment Issue ⚠️</h2>
        <p>Hey ${name || "there"}, we couldn't process your latest payment for your ${plan === "INTELLIGENCE" ? "Job Intelligence" : "Smart Tailoring"} subscription.</p>
        <p>Please update your payment method to keep your subscription active. Your access will be paused if payment isn't received within 3 days.</p>
        <div class="divider"></div>
        <p style="text-align:center">
          <a href="https://hiredbymorning.com/dashboard/upgrade" class="btn">Update Payment →</a>
        </p>
        <p style="font-size:12px;color:#64748B;text-align:center;margin-top:12px">
          Need help? Reply to this email and we'll sort it out.
        </p>
      </div>
      <div class="footer">
        <p>hiredbymorning</p>
      </div>
    `),
  };
}

export function weeklyDigestEmail(
  name: string,
  stats: {
    scansThisWeek: number;
    avgScore: number;
    applicationsTracked: number;
    topGap: string;
  }
): { subject: string; html: string } {
  return {
    subject: `Your weekly career report 📊`,
    html: wrap(`
      <div class="card">
        <div class="logo"><span>hiredbymorning</span></div>
        <h2>Weekly Report</h2>
        <p>Hey ${name || "there"}, here's your career progress this week:</p>
        <div style="text-align:center;margin:20px 0">
          <div class="stat">
            <div class="stat-num">${stats.scansThisWeek}</div>
            <div class="stat-label">Scans</div>
          </div>
          <div class="stat">
            <div class="stat-num">${stats.avgScore}</div>
            <div class="stat-label">Avg Score</div>
          </div>
          <div class="stat">
            <div class="stat-num">${stats.applicationsTracked}</div>
            <div class="stat-label">Applications</div>
          </div>
        </div>
        ${stats.topGap ? `<p>💡 <strong style="color:#F1F5F9">Tip:</strong> "${stats.topGap}" keeps showing up as a gap. Consider adding it to your resume or upskilling in this area.</p>` : ""}
        <div class="divider"></div>
        <p style="text-align:center">
          <a href="https://hiredbymorning.com/dashboard" class="btn">View Dashboard →</a>
        </p>
      </div>
      <div class="footer">
        <p>hiredbymorning · You're making progress. Keep going.</p>
        <p><a href="https://hiredbymorning.com/unsubscribe" style="color:#475569;font-size:11px">Unsubscribe from weekly emails</a></p>
      </div>
    `),
  };
}
