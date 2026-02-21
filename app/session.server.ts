import { createCookieSessionStorage, redirect } from "react-router";
import { db } from "./db/db";

type SessionData = {
  userId: string;
};

type SessionFlashData = {
  error: string;
};

const cookieDuration = 30 * 24 * 60 * 60; // 30 days

if (!process.env.SESSION_SECRET) {
  throw new Error("SESSION_SECRET environment variable is not set");
}

const { getSession, commitSession, destroySession } =
  createCookieSessionStorage<SessionData, SessionFlashData>({
    cookie: {
      name: "__session",
      httpOnly: true,
      maxAge: cookieDuration,
      path: "/",
      sameSite: "lax",
      secrets: [process.env.SESSION_SECRET],
      secure: process.env.APP_ENV === "production",
    },
  });

export async function requireAuth(request: Request) {
  const session = await getSession(request.headers.get("Cookie"));
  if (!session || !session.has("userId")) {
    throw redirect("/login");
  }
  const userId = session.get("userId");
  const user = await db.user.findUnique({
    where: { id: parseInt(userId as string, 10) },
  });
  if (!user) {
    throw redirect("/login");
  }
  return { user, session };
}

export { getSession, commitSession, destroySession };
