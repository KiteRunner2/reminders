import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("login", "routes/login.tsx"),
  route("logout", "routes/logout.tsx"),
  route("reminders/new", "routes/reminders/new.tsx"),
  route("reminders/:id", "routes/reminders/$id.tsx"),
  route("reminders/:id/edit", "routes/reminders/$id.edit.tsx"),
] satisfies RouteConfig;
