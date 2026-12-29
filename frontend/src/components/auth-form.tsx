"use client";

import Link from "next/link";
import { useActionState, useState, type ReactNode } from "react";
import { login, register, type FormState } from "@/lib/actions";
import { Pass } from "./pass";

const COPY = {
  login: {
    title: "Log in",
    submit: "Log in",
    pending: "Logging in…",
    prompt: "New here?",
    link: "Create an account",
    href: "/register",
  },
  register: {
    title: "Create your account",
    submit: "Create account",
    pending: "Creating account…",
    prompt: "Already have an account?",
    link: "Log in",
    href: "/login",
  },
} as const;

type FieldProps = React.ComponentProps<"input"> & {
  name: string;
  label: string;
  hint?: string;
  error?: string;
};

function Field({ name, label, hint, error, ...input }: FieldProps) {
  const noteId = `${name}-note`;
  const note = error ?? hint;
  return (
    <div>
      <label htmlFor={name} className="font-semibold">
        {label}
      </label>
      <input
        {...input}
        id={name}
        name={name}
        aria-invalid={error ? true : undefined}
        aria-describedby={note ? noteId : undefined}
        className={`mt-1.5 block w-full rounded-lg border bg-white px-3.5 py-3 ${error ? "border-alert" : "border-line"}`}
      />
      {note && (
        <p
          id={noteId}
          className={`mt-1.5 text-sm ${error ? "text-alert" : "text-slate"}`}
        >
          {note}
        </p>
      )}
    </div>
  );
}

type AuthFormProps = { mode: keyof typeof COPY; notice?: ReactNode };

export function AuthForm({ mode, notice }: AuthFormProps) {
  const [state, action, pending] = useActionState<FormState, FormData>(
    mode === "login" ? login : register,
    {},
  );
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const copy = COPY[mode];
  const errors = state.fieldErrors ?? {};

  return (
    <main className="mx-auto grid min-h-dvh max-w-5xl content-center gap-10 px-5 py-10 md:grid-cols-2 md:items-center md:gap-20">
      <div className="max-w-md md:order-last" aria-hidden>
        <Pass name={name} email={email} />
      </div>

      <div className="max-w-md">
        <h1 className="font-display text-4xl font-bold tracking-tight">
          {copy.title}
        </h1>
        {notice}
        <form action={action} className="mt-8 space-y-5">
          <div role="alert">
            {state.message && (
              <p className="font-semibold text-alert">{state.message}</p>
            )}
          </div>
          {mode === "register" && (
            <Field
              name="userName"
              label="Name"
              autoComplete="name"
              required
              maxLength={100}
              value={name}
              onChange={(event) => setName(event.target.value)}
              error={errors.userName}
            />
          )}
          <Field
            name="email"
            label="Email"
            type="email"
            autoComplete="email"
            required
            maxLength={255}
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            error={errors.email}
          />
          <Field
            name="password"
            label="Password"
            type="password"
            required
            {...(mode === "register"
              ? {
                  autoComplete: "new-password",
                  minLength: 8,
                  maxLength: 72,
                  hint: "Use at least 8 characters.",
                }
              : { autoComplete: "current-password" })}
            error={errors.password}
          />
          <button
            type="submit"
            disabled={pending}
            className="w-full cursor-pointer rounded-lg bg-cobalt px-5 py-3 font-semibold text-white hover:bg-cobalt-deep disabled:cursor-wait disabled:opacity-70"
          >
            {pending ? copy.pending : copy.submit}
          </button>
        </form>
        <p className="mt-6 text-slate">
          {copy.prompt}{" "}
          <Link
            href={copy.href}
            className="font-semibold text-cobalt underline underline-offset-4"
          >
            {copy.link}
          </Link>
        </p>
      </div>
    </main>
  );
}
