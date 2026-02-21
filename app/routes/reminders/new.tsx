import { redirect, useActionData } from "react-router";
import type { Route } from "./+types/new";
import { requireAuth } from "~/session.server";
import { db } from "~/db/db";
import { Navigation } from "~/components/Navigation";
import { ReminderForm } from "~/components/ReminderForm";

export async function loader({ request }: Route.LoaderArgs) {
  await requireAuth(request);
  return null;
}

export async function action({ request }: Route.ActionArgs) {
  const { user } = await requireAuth(request);
  const formData = await request.formData();

  const title = (formData.get("title") as string)?.trim();
  const description = (formData.get("description") as string)?.trim() || null;
  const dueDateUTC = formData.get("dueDateUTC") as string;

  if (!title) {
    return { error: "Title is required." };
  }
  if (!dueDateUTC) {
    return { error: "Due date is required." };
  }

  const dueDate = new Date(dueDateUTC);
  if (isNaN(dueDate.getTime())) {
    return { error: "Invalid due date." };
  }

  await db.reminder.create({
    data: {
      title,
      description,
      dueDate,
      userId: user.id,
    },
  });

  throw redirect("/");
}

export default function NewReminderPage() {
  const actionData = useActionData<typeof action>();

  return (
    <div className="min-h-screen">
      <Navigation />
      <main className="mx-auto max-w-2xl px-4 py-6">
        <h1 className="mb-6 text-xl font-semibold">New reminder</h1>
        <ReminderForm error={actionData?.error} />
      </main>
    </div>
  );
}
