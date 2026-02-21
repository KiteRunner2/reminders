import nodemailer from "nodemailer";

const MAIL_HOST = process.env.MAIL_HOST;
const MAIL_USER = process.env.MAIL_USER;
const MAIL_PASS = process.env.MAIL_PASS;
const MAIL_FROM = process.env.MAIL_FROM;
const MAIL_TO = process.env.MAIL_TO;

if (!MAIL_HOST || !MAIL_USER || !MAIL_PASS || !MAIL_FROM || !MAIL_TO) {
  throw new Error(
    "Email configuration is not defined in environment variables.",
  );
}

const transporter = nodemailer.createTransport({
  host: MAIL_HOST,
  port: 465,
  secure: true,
  auth: {
    user: MAIL_USER,
    pass: MAIL_PASS,
  },
});

type SendEmailParams = {
  subject: string;
  text: string;
  html?: string;
};

export async function sendEmail({ subject, text, html }: SendEmailParams) {
  const mailOptions = {
    from: MAIL_FROM,
    to: MAIL_TO,
    subject,
    text,
    html,
  };

  if (process.env.ENABLE_EMAIL_NOTIFICATIONS !== "true") {
    console.log(`[Email Mock] ${subject}`);
    return;
  }

  try {
    await transporter.sendMail(mailOptions);
    console.log(`[Email] Sent: "${subject}"`);
  } catch (error) {
    console.error("[Email] Error:", error);
  }
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function buildReminderEmailHtml(reminder: {
  title: string;
  description: string | null;
  dueDate: Date;
}): string {
  return `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 500px; margin: 0 auto; padding: 20px;">
      <h2 style="color: #2563eb; margin-bottom: 16px;">Reminder Due</h2>
      <h3 style="margin-bottom: 8px;">${escapeHtml(reminder.title)}</h3>
      ${reminder.description ? `<p style="color: #6b7280; margin-bottom: 12px;">${escapeHtml(reminder.description)}</p>` : ""}
      <p style="color: #6b7280;"><strong>Due:</strong> ${reminder.dueDate.toLocaleString()}</p>
    </div>
  `;
}

export function buildDigestEmailHtml(
  reminders: Array<{ title: string; dueDate: Date }>,
): string {
  const rows = reminders
    .map(
      (r) =>
        `<tr>
      <td style="padding: 8px 12px; border-bottom: 1px solid #e5e7eb;">${escapeHtml(r.title)}</td>
      <td style="padding: 8px 12px; border-bottom: 1px solid #e5e7eb; color: #6b7280;">${r.dueDate.toLocaleString()}</td>
    </tr>`,
    )
    .join("");

  return `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 500px; margin: 0 auto; padding: 20px;">
      <h2 style="color: #dc2626; margin-bottom: 16px;">Overdue Reminders (${reminders.length})</h2>
      <table style="width: 100%; border-collapse: collapse;">
        <thead>
          <tr>
            <th style="text-align: left; padding: 8px 12px; border-bottom: 2px solid #d1d5db; font-weight: 600;">Title</th>
            <th style="text-align: left; padding: 8px 12px; border-bottom: 2px solid #d1d5db; font-weight: 600;">Due Date</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
  `;
}
