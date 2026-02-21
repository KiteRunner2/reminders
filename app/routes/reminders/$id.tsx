import { Form, Link, redirect, useLoaderData } from "react-router";
import { ArrowLeft, Clock, Pencil, Trash2 } from "lucide-react";
import type { Route } from "./+types/$id";
import { requireAuth } from "~/session.server";
import { db } from "~/db/db";
import { Navigation } from "~/components/Navigation";
import { StatusBadge } from "~/components/StatusBadge";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "~/components/ui/card";

export async function loader({ request, params }: Route.LoaderArgs) {
  const { user } = await requireAuth(request);
  const id = parseInt(params.id, 10);

  const reminder = await db.reminder.findFirst({
    where: { id, userId: user.id },
  });

  if (!reminder) {
    throw new Response("Not found", { status: 404 });
  }

  return {
    reminder: {
      ...reminder,
      dueDate: reminder.dueDate.toISOString(),
      completedAt: reminder.completedAt?.toISOString() ?? null,
      createdAt: reminder.createdAt.toISOString(),
    },
  };
}

export async function action({ request, params }: Route.ActionArgs) {
  const { user } = await requireAuth(request);
  const id = parseInt(params.id, 10);
  const formData = await request.formData();
  const intent = formData.get("intent") as string;

  const reminder = await db.reminder.findFirst({
    where: { id, userId: user.id },
  });
  if (!reminder) {
    throw new Response("Not found", { status: 404 });
  }

  if (intent === "delete") {
    await db.reminder.delete({ where: { id } });
    throw redirect("/");
  }

  if (intent === "toggle") {
    await db.reminder.update({
      where: { id },
      data: {
        completed: !reminder.completed,
        completedAt: !reminder.completed ? new Date() : null,
      },
    });
    return { ok: true };
  }

  return null;
}

function formatDateTime(iso: string) {
  return new Date(iso).toLocaleString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export default function ReminderDetailPage() {
  const { reminder } = useLoaderData<typeof loader>();

  return (
    <div className="min-h-screen">
      <Navigation />
      <main className="mx-auto max-w-2xl px-4 py-6">
        <Button variant="ghost" size="sm" asChild className="mb-4">
          <Link to="/">
            <ArrowLeft className="h-4 w-4" />
            Back
          </Link>
        </Button>

        <Card>
          <CardHeader>
            <div className="flex items-start justify-between gap-2">
              <CardTitle className="text-xl">{reminder.title}</CardTitle>
              <StatusBadge
                dueDate={new Date(reminder.dueDate)}
                completed={reminder.completed}
              />
            </div>
          </CardHeader>

          <CardContent className="space-y-4">
            {reminder.description && (
              <p className="whitespace-pre-wrap text-muted-foreground">
                {reminder.description}
              </p>
            )}

            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Clock className="h-4 w-4" />
                Due: {formatDateTime(reminder.dueDate)}
              </div>
              {reminder.completedAt && (
                <div className="text-sm text-muted-foreground">
                  Completed: {formatDateTime(reminder.completedAt)}
                </div>
              )}
              <div className="text-xs text-muted-foreground">
                Created: {formatDateTime(reminder.createdAt)}
              </div>
            </div>
          </CardContent>

          <CardFooter className="gap-2">
            <Form method="post">
              <input type="hidden" name="intent" value="toggle" />
              <Button variant="outline" type="submit">
                {reminder.completed ? "Mark incomplete" : "Mark complete"}
              </Button>
            </Form>
            <Button variant="outline" asChild>
              <Link to={`/reminders/${reminder.id}/edit`}>
                <Pencil className="h-4 w-4" />
                Edit
              </Link>
            </Button>
            <Form method="post">
              <input type="hidden" name="intent" value="delete" />
              <Button variant="destructive" type="submit">
                <Trash2 className="h-4 w-4" />
                Delete
              </Button>
            </Form>
          </CardFooter>
        </Card>
      </main>
    </div>
  );
}
