import "server-only";
import { cookies } from "next/headers";

const BACKEND = process.env.BACKEND_INTERNAL_URL ?? "http://localhost:4000";

export type Role = "agent" | "admin";
export type Session = { id: string; role: Role; name: string; email: string };

/**
 * Resolve the current user (agent or admin) by asking the backend to validate
 * the session cookie. Returns null when there is no valid session.
 */
export async function getSession(): Promise<Session | null> {
  const cookieHeader = (await cookies()).toString();
  if (!cookieHeader.includes("nyumba_session")) return null;
  try {
    const res = await fetch(`${BACKEND}/api/auth/me`, {
      headers: { cookie: cookieHeader },
      cache: "no-store",
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { user: Session };
    return data.user;
  } catch {
    return null;
  }
}
