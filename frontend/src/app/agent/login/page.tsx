import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { LoginForm } from "@/components/LoginForm";

export const metadata: Metadata = {
  title: "Agent login",
  description: "Log in to your Nyumba agent account to manage your listings.",
  robots: { index: false, follow: true },
};

export default async function AgentLoginPage() {
  const session = await getSession();
  if (session?.role === "agent") redirect("/agent/dashboard");
  if (session?.role === "admin") redirect("/admin");

  return (
    <div className="shell flex justify-center py-16">
      <div className="w-full max-w-md">
        <h1 className="mt-3 text-center font-display text-4xl font-semibold text-ink">
          Agent login
        </h1>
        <p className="mb-8 mt-2 text-center text-ink-muted">
          Manage your listings, photos and inquiries.
        </p>
        <div className="rounded-2xl border border-line bg-white p-7 shadow-sm">
          <LoginForm endpoint="/api/auth/login" redirectTo="/agent/dashboard" />
        </div>
        <p className="mt-6 text-center text-sm text-ink-muted">
          Agents are registered by Nyumba administrators. Need an account?{" "}
          <span className="text-ink-soft">Contact your admin.</span>
        </p>
      </div>
    </div>
  );
}
