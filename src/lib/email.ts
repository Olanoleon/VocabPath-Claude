import { Resend } from "resend";

const ADMIN_EMAIL = "olanoleon@gmail.com";

let _resend: Resend | null = null;
function getResend() {
  if (!_resend) {
    _resend = new Resend(process.env.RESEND_API_KEY);
  }
  return _resend;
}

type VerificationPurpose = "admin" | "learner";

const PURPOSE_COPY: Record<VerificationPurpose, { subject: string; heading: string; intro: string }> = {
  admin: {
    subject: "VocabPath Admin Verification",
    heading: "VocabPath Admin Login",
    intro: "Use this code to complete your admin sign-in:",
  },
  learner: {
    subject: "Your VocabPath sign-in code",
    heading: "Sign in to VocabPath",
    intro: "Use this code to sign in — no password needed:",
  },
};

export async function sendVerificationCode(
  code: string,
  recipientEmail?: string | null,
  purpose: VerificationPurpose = "admin"
) {
  const toEmail = (recipientEmail || ADMIN_EMAIL).trim();
  if (!toEmail) {
    throw new Error("Missing recipient email");
  }
  const copy = PURPOSE_COPY[purpose];
  const { error } = await getResend().emails.send({
    from: "VocabPath <onboarding@resend.dev>",
    to: toEmail,
    subject: `${code} — ${copy.subject}`,
    html: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 400px; margin: 0 auto; padding: 40px 20px;">
        <h2 style="color: #146150; margin-bottom: 8px;">${copy.heading}</h2>
        <p style="color: #6b7280; font-size: 14px; margin-bottom: 24px;">
          ${copy.intro}
        </p>
        <div style="background: #f3f4f6; border-radius: 12px; padding: 24px; text-align: center; margin-bottom: 24px;">
          <span style="font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #111827;">
            ${code}
          </span>
        </div>
        <p style="color: #9ca3af; font-size: 12px;">
          This code expires in 5 minutes. If you didn't request this, you can safely ignore it.
        </p>
      </div>
    `,
  });

  if (error) {
    console.error("Failed to send verification email:", error);
    throw new Error("Failed to send verification email");
  }
}
