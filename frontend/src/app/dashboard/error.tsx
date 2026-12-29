"use client";

export default function DashboardError({ retry }: { retry: () => void }) {
  return (
    <main className="mx-auto max-w-5xl px-5 py-10 md:py-16">
      <h1 className="font-display text-4xl font-bold tracking-tight">
        Your account didn&apos;t load
      </h1>
      <p className="mt-3 text-slate">
        The server can&apos;t be reached right now. You&apos;re still logged in.
      </p>
      <button
        type="button"
        onClick={() => retry()}
        className="mt-8 cursor-pointer rounded-lg bg-cobalt px-5 py-3 font-semibold text-white hover:bg-cobalt-deep"
      >
        Try again
      </button>
    </main>
  );
}
