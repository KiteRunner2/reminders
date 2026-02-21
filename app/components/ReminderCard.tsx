import { Form, Link } from "react-router";
import { Check, Clock, Pencil, Trash2, Undo2 } from "lucide-react";
import { Card, CardContent } from "~/components/ui/card";
import { Button } from "~/components/ui/button";
import { StatusBadge } from "~/components/StatusBadge";

type ReminderCardProps = {
  reminder: {
    id: number;
    title: string;
    description: string | null;
    dueDate: string;
    completed: boolean;
  };
};

function formatRelativeDate(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = date.getTime() - now.getTime();
  const diffMins = Math.round(diffMs / 60000);
  const diffHours = Math.round(diffMs / 3600000);
  const diffDays = Math.round(diffMs / 86400000);

  if (Math.abs(diffMins) < 60) {
    if (diffMins <= 0) return `${Math.abs(diffMins)}m ago`;
    return `in ${diffMins}m`;
  }
  if (Math.abs(diffHours) < 24) {
    if (diffHours <= 0) return `${Math.abs(diffHours)}h ago`;
    return `in ${diffHours}h`;
  }
  if (diffDays <= 0) return `${Math.abs(diffDays)}d ago`;
  return `in ${diffDays}d`;
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function ReminderCard({ reminder }: ReminderCardProps) {
  return (
    <Card className={reminder.completed ? "opacity-60" : ""}>
      <CardContent className="flex items-start gap-3 py-3">
        <Form method="post" className="shrink-0 pt-0.5">
          <input type="hidden" name="id" value={reminder.id} />
          <input type="hidden" name="intent" value="toggle" />
          <Button
            type="submit"
            variant={reminder.completed ? "secondary" : "outline"}
            size="icon"
            className="h-8 w-8"
            title={reminder.completed ? "Mark incomplete" : "Mark complete"}
          >
            {reminder.completed ? (
              <Undo2 className="h-4 w-4" />
            ) : (
              <Check className="h-4 w-4" />
            )}
          </Button>
        </Form>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <Link
              to={`/reminders/${reminder.id}`}
              className={`font-medium hover:underline ${reminder.completed ? "line-through" : ""}`}
            >
              {reminder.title}
            </Link>
            <StatusBadge
              dueDate={new Date(reminder.dueDate)}
              completed={reminder.completed}
            />
          </div>

          {reminder.description && (
            <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
              {reminder.description}
            </p>
          )}

          <div className="mt-2 flex items-center gap-3">
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              <Clock className="h-3 w-3" />
              {formatDate(reminder.dueDate)}
              <span className="text-muted-foreground/70">
                ({formatRelativeDate(reminder.dueDate)})
              </span>
            </span>
          </div>
        </div>

        <div className="flex shrink-0 gap-1">
          <Button variant="ghost" size="icon" className="h-8 w-8" asChild>
            <Link to={`/reminders/${reminder.id}/edit`}>
              <Pencil className="h-4 w-4" />
            </Link>
          </Button>
          <Form method="post">
            <input type="hidden" name="id" value={reminder.id} />
            <input type="hidden" name="intent" value="delete" />
            <Button
              type="submit"
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-destructive hover:text-destructive"
              title="Delete"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </Form>
        </div>
      </CardContent>
    </Card>
  );
}
