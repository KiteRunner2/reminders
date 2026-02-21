import { Form, Link } from "react-router";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Textarea } from "~/components/ui/textarea";
import { Alert, AlertDescription } from "~/components/ui/alert";

type ReminderFormProps = {
  defaultValues?: {
    title: string;
    description: string | null;
    dueDate: string;
  };
  error?: string;
};

export function ReminderForm({ defaultValues, error }: ReminderFormProps) {
  return (
    <Form method="post" className="space-y-4">
      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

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
          name="dueDate"
          type="datetime-local"
          defaultValue={defaultValues?.dueDate}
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
