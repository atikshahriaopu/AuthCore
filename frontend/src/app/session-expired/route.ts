import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE } from "@/lib/session";

// Pages can't delete cookies while rendering, so the dashboard sends people
// here when the backend rejects their token.
export async function GET() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/login?notice=expired");
}
