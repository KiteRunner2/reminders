import { redirect, useActionData, useLoaderData } from "react-router";
import type { Route } from "./+types/$id.edit";
import { requireAuth } from "~/session.server";
import { db } from "~/db/db";
import { Navigation } from "~/components/Navigation";
import { ReminderForm } from "~/components/ReminderForm";

export async function loader({ request, params }: Route.LoaderArgs) {
  const { user } = await requireAuth(request);
  const id = parseInt(params.id, 10);

  const reminder = await db.reminder.findFirst({
    where: { id, userId: user.id },
  });

  if (!reminder) {
    throw new Response("Not found", { status: 404 });
  }

  // Format dueDate for datetime-local input (YYYY-MM-DDTHH:mm)
  const dueDate = new Date(reminder.dueDate);
  const dueDateStr = `${dueDate.getFullYear()}-${String(dueDate.getMonth() + 1).padStart(2, "0")}-${String(dueDate.getDate()).padStart(2, "0")}T${String(dueDate.getHours()).padStart(2, "0")}:${String(dueDate.getMinutes()).padStart(2, "0")}`;

  return {
    reminder: {
      id: reminder.id,
      title: reminder.title,
      description: reminder.description,
      dueDate: dueDateStr,
    },
  };
}

export async function action({ request, params }: Route.ActionArgs) {
  const { user } = await requireAuth(request);
  const id = parseInt(params.id, 10);
  const formData = await request.formData();

  const reminder = await db.reminder.findFirst({
    where: { id, userId: user.id },
  });
  if (!reminder) {
    throw new Response("Not found", { status: 404 });
  }

  const title = (formData.get("title") as string)?.trim();
  const description = (formData.get("description") as string)?.trim() || null;
  const dueDateStr = formData.get("dueDate") as string;

  if (!title) {
    return { error: "Title is required." };
  }
  if (!dueDateStr) {
    return { error: "Due date is required." };
  }

  const dueDate = new Date(dueDateStr);
  if (isNaN(dueDate.getTime())) {
    return { error: "Invalid due date." };
  }

  await db.reminder.update({
    where: { id },
    data: {
      title,
      description,
      dueDate,
      notifiedAt: dueDate > new Date() ? null : reminder.notifiedAt,
    },
  });

  throw redirect(`/reminders/${id}`);
}

export default function EditReminderPage() {
  const { reminder } = useLoaderData<typeof loader>();
  const actionData = useActionData<typeof action>();

  return (
    <div className="min-h-screen">
      <Navigation />
      <main className="mx-auto max-w-2xl px-4 py-6">
        <h1 className="mb-6 text-xl font-semibold">Edit reminder</h1>
        <ReminderForm
          defaultValues={reminder}
          error={actionData?.error}
        />
      </main>
    </div>
  );
}
