import { db } from "~/db/db";
import {
  sendEmail,
  buildReminderEmailHtml,
  buildDigestEmailHtml,
} from "~/services/email.server";

export async function checkDueReminders() {
  const dueReminders = await db.reminder.findMany({
    where: {
      dueDate: { lte: new Date() },
      completed: false,
      notifiedAt: null,
    },
  });

  if (dueReminders.length === 0) return;
  console.log(
    `[Cron] Found ${dueReminders.length} due reminder(s) to notify.`,
  );

  // Mark as notified first to prevent duplicates
  await Promise.all(
    dueReminders.map((r) =>
      db.reminder.update({
        where: { id: r.id },
        data: { notifiedAt: new Date() },
      }),
    ),
  );

  // Send individual emails
  await Promise.all(
    dueReminders.map((r) =>
      sendEmail({
        subject: `Reminder: ${r.title}`,
        text: `${r.title}${r.description ? "\n\n" + r.description : ""}\n\nDue: ${r.dueDate.toLocaleString()}`,
        html: buildReminderEmailHtml(r),
      }),
    ),
  );
}

export async function sendDailyDigest() {
  const overdueReminders = await db.reminder.findMany({
    where: {
      dueDate: { lt: new Date() },
      completed: false,
    },
    orderBy: { dueDate: "asc" },
  });

  if (overdueReminders.length === 0) {
    console.log("[Cron] No overdue reminders for digest.");
    return;
  }

  console.log(
    `[Cron] Sending daily digest with ${overdueReminders.length} overdue reminder(s).`,
  );

  await sendEmail({
    subject: `Daily Digest: ${overdueReminders.length} overdue reminder(s)`,
    text: overdueReminders
      .map((r) => `- ${r.title} (due ${r.dueDate.toLocaleString()})`)
      .join("\n"),
    html: buildDigestEmailHtml(overdueReminders),
  });

  // Update digest timestamp
  await Promise.all(
    overdueReminders.map((r) =>
      db.reminder.update({
        where: { id: r.id },
        data: { digestNotifiedAt: new Date() },
      }),
    ),
  );
}
