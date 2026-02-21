import { Link, useLoaderData, useSearchParams } from "react-router";
import { Plus } from "lucide-react";
import type { Route } from "./+types/home";
import { requireAuth } from "~/session.server";
import { db } from "~/db/db";
import { Navigation } from "~/components/Navigation";
import { ReminderCard } from "~/components/ReminderCard";
import { EmptyState } from "~/components/EmptyState";
import { Button } from "~/components/ui/button";

export function meta() {
  return [{ title: "My Reminders" }];
}

export async function loader({ request }: Route.LoaderArgs) {
  const { user } = await requireAuth(request);
  const url = new URL(request.url);
  const filter = url.searchParams.get("filter") || "all";

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  let where: Record<string, unknown> = { userId: user.id };

  switch (filter) {
    case "today":
      where = {
        ...where,
        completed: false,
        dueDate: { gte: today, lt: tomorrow },
      };
      break;
    case "overdue":
      where = {
        ...where,
        completed: false,
        dueDate: { lt: now },
      };
      break;
    case "completed":
      where = { ...where, completed: true };
      break;
    default:
      where = { ...where, completed: false };
      break;
  }

  const reminders = await db.reminder.findMany({
    where,
    orderBy: { dueDate: "asc" },
  });

  const counts = {
    all: await db.reminder.count({
      where: { userId: user.id, completed: false },
    }),
    today: await db.reminder.count({
      where: {
        userId: user.id,
        completed: false,
        dueDate: { gte: today, lt: tomorrow },
      },
    }),
    overdue: await db.reminder.count({
      where: {
        userId: user.id,
        completed: false,
        dueDate: { lt: now },
      },
    }),
    completed: await db.reminder.count({
      where: { userId: user.id, completed: true },
    }),
  };

  return {
    reminders: reminders.map((r) => ({
      ...r,
      dueDate: r.dueDate.toISOString(),
    })),
    counts,
    filter,
  };
}

export async function action({ request }: Route.ActionArgs) {
  const { user } = await requireAuth(request);
  const formData = await request.formData();
  const intent = formData.get("intent") as string;
  const id = parseInt(formData.get("id") as string, 10);

  const reminder = await db.reminder.findFirst({
    where: { id, userId: user.id },
  });
  if (!reminder) {
    return { error: "Reminder not found" };
  }

  if (intent === "toggle") {
    await db.reminder.update({
      where: { id },
      data: {
        completed: !reminder.completed,
        completedAt: !reminder.completed ? new Date() : null,
      },
    });
  } else if (intent === "delete") {
    await db.reminder.delete({ where: { id } });
  }

  return { ok: true };
}

const filters = [
  { key: "all", label: "Active" },
  { key: "today", label: "Today" },
  { key: "overdue", label: "Overdue" },
  { key: "completed", label: "Done" },
] as const;

export default function HomePage() {
  const { reminders, counts, filter } = useLoaderData<typeof loader>();
  const [, setSearchParams] = useSearchParams();

  return (
    <div className="min-h-screen">
      <Navigation />

      <main className="mx-auto max-w-2xl px-4 py-4">
        {/* Filter tabs */}
        <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
          {filters.map((f) => {
            const count = counts[f.key];
            const isActive = filter === f.key;
            return (
              <button
                key={f.key}
                onClick={() =>
                  setSearchParams(
                    f.key === "all" ? {} : { filter: f.key },
                  )
                }
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
                }`}
              >
                {f.label}
                {count > 0 && (
                  <span
                    className={`inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-xs ${
                      isActive
                        ? "bg-primary-foreground/20 text-primary-foreground"
                        : "bg-background text-foreground"
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Reminder list */}
        {reminders.length === 0 ? (
          <EmptyState
            message={
              filter === "all"
                ? "No active reminders"
                : filter === "today"
                  ? "Nothing due today"
                  : filter === "overdue"
                    ? "No overdue reminders"
                    : "No completed reminders"
            }
          />
        ) : (
          <div className="space-y-2">
            {reminders.map((reminder) => (
              <ReminderCard key={reminder.id} reminder={reminder} />
            ))}
          </div>
        )}

        {/* FAB for new reminder */}
        <Button
          asChild
          size="lg"
          className="fixed bottom-6 right-6 h-14 w-14 rounded-full shadow-lg sm:hidden"
        >
          <Link to="/reminders/new">
            <Plus className="h-6 w-6" />
          </Link>
        </Button>

        {/* Desktop new reminder button */}
        <div className="mt-4 hidden sm:block">
          <Button asChild>
            <Link to="/reminders/new">
              <Plus className="h-4 w-4" />
              New reminder
            </Link>
          </Button>
        </div>
      </main>
    </div>
  );
}
