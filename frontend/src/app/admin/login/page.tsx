import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { LoginForm } from "@/components/LoginForm";

export const metadata: Metadata = {
  title: "Admin login",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage() {
  const session = await getSession();
  if (session?.role === "admin") redirect("/admin");
  if (session?.role === "agent") redirect("/agent/dashboard");

  return (
    <div className="shell flex justify-center py-16">
      <div className="w-full max-w-md">
        <p className="eyebrow text-center">Administration</p>
        <h1 className="mt-3 text-center font-display text-4xl font-semibold text-ink">Admin login</h1>
        <p className="mb-8 mt-2 text-center text-ink-muted">
          Register and manage Nyumba agents.
        </p>
        <div className="rounded-2xl border border-line bg-white p-7 shadow-sm">
          <LoginForm endpoint="/api/admin/login" redirectTo="/admin" />
        </div>
      </div>
    </div>
  );
}
