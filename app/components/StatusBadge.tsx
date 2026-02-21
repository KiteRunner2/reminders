import { Badge } from "~/components/ui/badge";

type StatusBadgeProps = {
  dueDate: Date;
  completed: boolean;
};

export function getStatus(dueDate: Date, completed: boolean) {
  if (completed) return "completed";
  const now = new Date();
  const due = new Date(dueDate);
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  if (due < now) return "overdue";
  if (due < tomorrow) return "today";
  return "upcoming";
}

export function StatusBadge({ dueDate, completed }: StatusBadgeProps) {
  const status = getStatus(dueDate, completed);

  const config = {
    completed: { label: "Completed", variant: "success" as const },
    overdue: { label: "Overdue", variant: "destructive" as const },
    today: { label: "Due today", variant: "warning" as const },
    upcoming: { label: "Upcoming", variant: "secondary" as const },
  };

  const { label, variant } = config[status];

  return <Badge variant={variant}>{label}</Badge>;
}
