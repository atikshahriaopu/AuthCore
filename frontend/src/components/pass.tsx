type PassProps = { name: string; email: string; memberId?: number };

/** The membership pass: filled in live on the forms, issued on the dashboard. */
export function Pass({ name, email, memberId }: PassProps) {
  return (
    <div className="flex aspect-[8/5] w-full max-w-md flex-col rounded-3xl bg-marigold p-6 text-ink sm:p-8">
      <div aria-hidden className="mx-auto h-3 w-16 rounded-full bg-mist" />
      <p
        className={`mt-auto line-clamp-2 font-display text-4xl leading-none font-extrabold tracking-tight wrap-anywhere sm:text-5xl ${name ? "" : "opacity-35"}`}
      >
        {name || "Your name"}
      </p>
      <div className="mt-4 flex items-baseline justify-between gap-4">
        <p className={`min-w-0 truncate ${email ? "" : "opacity-60"}`}>
          {email || "you@example.com"}
        </p>
        {memberId !== undefined && (
          <p className="shrink-0 font-semibold">No. {memberId}</p>
        )}
      </div>
    </div>
  );
}
