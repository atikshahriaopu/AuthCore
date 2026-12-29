import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthForm } from "@/components/auth-form";

export const metadata: Metadata = { title: "Log in" };

const NOTICES: Record<string, string> = {
  expired: "Your session has ended. Log in again to continue.",
  registered: "Your account is ready. Log in to continue.",
};

type SearchParams = PageProps<"/login">["searchParams"];

async function Notice({ searchParams }: { searchParams: SearchParams }) {
  const { notice } = await searchParams;
  const message = typeof notice === "string" ? NOTICES[notice] : undefined;
  return message ? <p className="mt-3 text-slate">{message}</p> : null;
}

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <AuthForm
      mode="login"
      notice={
        <Suspense fallback={null}>
          <Notice searchParams={searchParams} />
        </Suspense>
      }
    />
  );
}
