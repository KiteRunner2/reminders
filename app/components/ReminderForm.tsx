import { useState } from "react";
import { Form, Link } from "react-router";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Textarea } from "~/components/ui/textarea";
import { Alert, AlertDescription } from "~/components/ui/alert";

/** Convert a UTC ISO string to a datetime-local value using the browser's timezone */
function toLocalDatetime(iso: string): string {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** Convert a datetime-local value to a UTC ISO string using the browser's timezone */
function toUTCIso(local: string): string {
  return new Date(local).toISOString();
}

type ReminderFormProps = {
  defaultValues?: {
    title: string;
    description: string | null;
    dueDateUTC: string; // ISO string in UTC
  };
  error?: string;
};

export function ReminderForm({ defaultValues, error }: ReminderFormProps) {
  const [localDatetime, setLocalDatetime] = useState(() =>
    defaultValues?.dueDateUTC ? toLocalDatetime(defaultValues.dueDateUTC) : "",
  );

  return (
    <Form method="post" className="space-y-4">
      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Hidden field sends the UTC ISO string to the server */}
      <input
        type="hidden"
        name="dueDateUTC"
        value={localDatetime ? toUTCIso(localDatetime) : ""}
      />

      <div className="space-y-2">
        <label htmlFor="title" className="text-sm font-medium">
          Title
        </label>
        <Input
          id="title"
          name="title"
          placeholder="Reminder title"
          defaultValue={defaultValues?.title}
          required
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="description" className="text-sm font-medium">
          Description
        </label>
        <Textarea
          id="description"
          name="description"
          placeholder="Optional description..."
          defaultValue={defaultValues?.description ?? ""}
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="dueDate" className="text-sm font-medium">
          Due date
        </label>
        <Input
          id="dueDate"
          type="datetime-local"
          value={localDatetime}
          onChange={(e) => setLocalDatetime(e.target.value)}
          required
        />
      </div>

      <div className="flex gap-3 pt-2">
        <Button type="submit">Save</Button>
        <Button variant="outline" asChild>
          <Link to="/">Cancel</Link>
        </Button>
      </div>
    </Form>
  );
}
