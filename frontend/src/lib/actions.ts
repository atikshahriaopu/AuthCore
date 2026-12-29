"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { postJson, type BackendError } from "./backend";
import { SESSION_COOKIE, secondsLeft } from "./session";

export type FormState = {
  message?: string;
  fieldErrors?: Record<string, string>;
};

const UNAVAILABLE: FormState = {
  message: "The server can't be reached right now. Try again in a moment.",
};

const text = (form: FormData, name: string) => String(form.get(name) ?? "");

async function startSession(token: string) {
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: secondsLeft(token),
  });
}

/** Turns a failed backend response into something the form can show. */
async function toFormState(response: Response): Promise<FormState> {
  if (response.status >= 500) return UNAVAILABLE;
  const error: BackendError = await response.json().catch(() => ({}));
  const fieldErrors = error.fieldErrors ?? {};
  return Object.keys(fieldErrors).length > 0
    ? { fieldErrors }
    : { message: error.message ?? "That didn't work. Check your details." };
}

export async function login(
  _previous: FormState,
  form: FormData,
): Promise<FormState> {
  try {
    const response = await postJson("/api/auth/login", {
      email: text(form, "email").trim(),
      password: text(form, "password"),
    });
    if (!response.ok) return await toFormState(response);
    await startSession(await response.text());
  } catch (error) {
    console.error("Login failed", error);
    return UNAVAILABLE;
  }
  redirect("/dashboard");
}

export async function register(
  _previous: FormState,
  form: FormData,
): Promise<FormState> {
  const email = text(form, "email").trim();
  const password = text(form, "password");
  let signedIn = false;

  try {
    const response = await postJson("/api/auth/register", {
      userName: text(form, "userName").trim(),
      email,
      password,
    });
    if (!response.ok) return await toFormState(response);
  } catch (error) {
    console.error("Registration failed", error);
    return UNAVAILABLE;
  }

  // The account exists from here on, so a failure must not look like a failed
  // registration: send the person to log in instead.
  try {
    const response = await postJson("/api/auth/login", { email, password });
    if (response.ok) {
      await startSession(await response.text());
      signedIn = true;
    }
  } catch (error) {
    console.error("Login after registration failed", error);
  }
  redirect(signedIn ? "/dashboard" : "/login?notice=registered");
}

export async function logout() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/login");
}
