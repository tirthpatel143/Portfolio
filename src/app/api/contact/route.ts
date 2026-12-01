import nodemailer from "nodemailer";

// nodemailer needs Node.js APIs (net/tls), so this handler must not run on the edge runtime.
export const runtime = "nodejs";

const MAX = { name: 120, email: 200, message: 5000 };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

const fail = (error: string, status: number) => Response.json({ success: false, error }, { status });

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return fail("Invalid request.", 400);
  }

  // Honeypot: real visitors never see or fill the "company" field; bots usually do.
  // Pretend success so bots don't retry.
  if (typeof body.company === "string" && body.company.trim() !== "") {
    return Response.json({ success: true });
  }

  const name = String(body.name ?? "").trim();
  const email = String(body.email ?? "").trim();
  const message = String(body.message ?? "").trim();

  if (!name || !email || !message) return fail("Please fill in your name, email and message.", 400);
  if (!EMAIL_RE.test(email)) return fail("Please enter a valid email address.", 400);
  if (name.length > MAX.name || email.length > MAX.email || message.length > MAX.message) {
    return fail("Your message is too long. Please shorten it and try again.", 400);
  }

  const emailAddress = process.env.EMAIL_ADDRESS?.trim();
  const passkey = process.env.GMAIL_PASSKEY?.replace(/\s+/g, "");

  if (!emailAddress || !passkey) {
    // Logged for the site owner only; the visitor gets a friendly message.
    console.error("[contact] EMAIL_ADDRESS or GMAIL_PASSKEY is missing in this environment.");
    return fail("The contact form is temporarily unavailable. Please email me directly instead.", 503);
  }

  const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: { user: emailAddress, pass: passkey },
  });

  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const safeMessage = escapeHtml(message);
  // Strip line breaks so a visitor's name can't inject extra mail headers.
  const subjectName = name.replace(/[\r\n]+/g, " ").slice(0, 80);

  try {
    await transporter.sendMail({
      from: `"Portfolio Contact" <${emailAddress}>`,
      to: emailAddress,
      replyTo: { name: subjectName, address: email },
      subject: `Portfolio message from ${subjectName}`,
      text: `New message from your portfolio contact form\n\nName: ${name}\nEmail: ${email}\n\n${message}`,
      html: `
        <div style="font-family: -apple-system, Segoe UI, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px; background: #f8fafc;">
          <h2 style="color: #1d4ed8; margin: 0 0 16px; font-size: 20px;">New portfolio message</h2>
          <table style="width: 100%; border-collapse: collapse; margin-bottom: 16px; font-size: 14px;">
            <tr><td style="padding: 6px 0; color: #64748b; width: 80px;">Name</td><td style="padding: 6px 0; color: #0f172a;"><strong>${safeName}</strong></td></tr>
            <tr><td style="padding: 6px 0; color: #64748b;">Email</td><td style="padding: 6px 0;"><a href="mailto:${safeEmail}" style="color: #2563eb;">${safeEmail}</a></td></tr>
          </table>
          <div style="background: #ffffff; padding: 16px; border-left: 4px solid #3b82f6; border-radius: 6px; color: #1e293b; line-height: 1.6; white-space: pre-wrap; font-size: 14px;">${safeMessage}</div>
          <p style="margin-top: 20px; font-size: 12px; color: #94a3b8; text-align: center;">Reply to this email to answer ${safeName} directly.</p>
        </div>
      `,
    });
    return Response.json({ success: true });
  } catch (error) {
    const err = error as { code?: string; responseCode?: number; message?: string };
    console.error("[contact] Failed to send email:", err.code, err.responseCode, err.message);
    if (err.code === "EAUTH" || err.responseCode === 535) {
      console.error("[contact] Gmail rejected the login. Regenerate the App Password and update GMAIL_PASSKEY.");
    }
    return fail("Your message couldn't be sent right now. Please try again or email me directly.", 502);
  }
}
