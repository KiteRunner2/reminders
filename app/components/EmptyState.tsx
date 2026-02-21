import { Bell } from "lucide-react";

type EmptyStateProps = {
  message?: string;
};

export function EmptyState({ message = "No reminders yet" }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
      <Bell className="mb-4 h-12 w-12 opacity-30" />
      <p className="text-lg">{message}</p>
    </div>
  );
}
