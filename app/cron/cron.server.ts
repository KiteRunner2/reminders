import nodeCron from "node-cron";
import { checkDueReminders, sendDailyDigest } from "./tasks.js";

declare global {
  var __cronInitialized: boolean | undefined;
}

export function initCron() {
  if (globalThis.__cronInitialized) {
    console.log("Cron jobs already initialized, skipping.");
    return;
  }
  globalThis.__cronInitialized = true;

  // Check for due reminders every minute
  nodeCron.schedule("*/1 * * * *", checkDueReminders);

  // Send daily overdue digest at 8:00 AM
  nodeCron.schedule("0 8 * * *", sendDailyDigest);
}
