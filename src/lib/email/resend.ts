import { Resend } from "resend";
import {
  welcomeEmail,
  scanCompleteEmail,
  subscriptionActivatedEmail,
  paymentFailedEmail,
} from "./templates";

const resend = new Resend(process.env.RESEND_API_KEY || "re_placeholder");

const FROM = process.env.EMAIL_FROM || "hello@hiredbymorning.com";

interface SendEmailParams {
  to: string;
  subject: string;
  html: string;
}

export async function sendEmail(params: SendEmailParams): Promise<void>;
export async function sendEmail(to: string, subject: string, html: string): Promise<void>;
export async function sendEmail(
  toOrParams: string | SendEmailParams,
  subject?: string,
  html?: string
): Promise<void> {
  try {
    const to = typeof toOrParams === "string" ? toOrParams : toOrParams.to;
    const subj = typeof toOrParams === "string" ? subject! : toOrParams.subject;
    const body = typeof toOrParams === "string" ? html! : toOrParams.html;

    await resend.emails.send({
      from: `hiredbymorning <${FROM}>`,
      to,
      subject: subj,
      html: body,
    });
  } catch (error) {
    console.error("Email send failed:", error);
  }
}

// Convenience functions
export async function sendWelcomeEmail(email: string, name: string) {
  const { subject, html } = welcomeEmail(name);
  return sendEmail({ to: email, subject, html });
}

export async function sendScanCompleteEmail(
  email: string,
  name: string,
  score: number,
  fileName: string
) {
  const { subject, html } = scanCompleteEmail(name, score, fileName);
  return sendEmail({ to: email, subject, html });
}

export async function sendSubscriptionActivatedEmail(
  email: string,
  name: string,
  plan: string
) {
  const { subject, html } = subscriptionActivatedEmail(name, plan);
  return sendEmail({ to: email, subject, html });
}

export async function sendPaymentFailedEmail(
  email: string,
  name: string,
  plan: string
) {
  const { subject, html } = paymentFailedEmail(name, plan);
  return sendEmail({ to: email, subject, html });
}

// Legacy emailTemplates export for backwards compatibility
export const emailTemplates = {
  welcome(name: string): string {
    return welcomeEmail(name).html;
  },
  subscriptionActivated(name: string, tier: string): string {
    return subscriptionActivatedEmail(name, tier).html;
  },
  paymentFailed(name: string): string {
    return paymentFailedEmail(name, "SMART").html;
  },
  scanComplete(name: string, score: number, fileName: string): string {
    return scanCompleteEmail(name, score, fileName).html;
  },
};

export default resend;
