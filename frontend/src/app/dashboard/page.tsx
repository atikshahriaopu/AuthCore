import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Pass } from "@/components/pass";
import { logout } from "@/lib/actions";
import { backend, type User } from "@/lib/backend";
import { SESSION_COOKIE } from "@/lib/session";

export const metadata: Metadata = { title: "Your account" };

async function getCurrentUser(): Promise<User> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) redirect("/login");

  const response = await backend("/api/users/me", {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (response.status === 401) redirect("/session-expired");
  if (!response.ok) throw new Error(`Backend returned ${response.status}`);
  return response.json();
}

async function Account() {
  const user = await getCurrentUser();
  return <Pass name={user.userName} email={user.email} memberId={user.id} />;
}

export default function DashboardPage() {
  return (
    <main className="mx-auto max-w-5xl px-5 py-10 md:py-16">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-4xl font-bold tracking-tight">
          Your account
        </h1>
        <form action={logout}>
          <button
            type="submit"
            className="cursor-pointer rounded-lg border border-line px-5 py-2.5 font-semibold hover:bg-white"
          >
            Log out
          </button>
        </form>
      </div>
      <p className="mt-3 mb-10 text-slate">
        You&apos;re logged in with the details on this pass.
      </p>
      <Suspense
        fallback={
          <div
            role="status"
            className="grid aspect-[8/5] w-full max-w-md place-items-center rounded-3xl bg-marigold/40"
          >
            Loading your account…
          </div>
        }
      >
        <Account />
      </Suspense>
    </main>
  );
}
