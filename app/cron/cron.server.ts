import nodeCron from "node-cron";
import { checkDueReminders, sendDailyDigest } from "./tasks.js";

export function initCron() {
  // Check for due reminders every minute
  nodeCron.schedule("*/1 * * * *", checkDueReminders);

  // Send daily overdue digest at 8:00 AM
  nodeCron.schedule("0 8 * * *", sendDailyDigest);
}
