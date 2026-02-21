import { Form, Link } from "react-router";
import { Bell, LogOut } from "lucide-react";
import { Button } from "~/components/ui/button";

export function Navigation() {
  return (
    <nav className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="mx-auto flex h-14 max-w-2xl items-center justify-between px-4">
        <Link to="/" className="flex items-center gap-2 font-semibold">
          <Bell className="h-5 w-5 text-primary" />
          <span className="hidden sm:inline">My Reminders</span>
        </Link>
        <Form method="post" action="/logout">
          <Button variant="ghost" size="icon" type="submit" title="Logout">
            <LogOut className="h-5 w-5" />
          </Button>
        </Form>
      </div>
    </nav>
  );
}
