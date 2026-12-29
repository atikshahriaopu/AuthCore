export const SESSION_COOKIE = "session";

/**
 * Seconds until the token expires, or 0 if it is expired or unreadable.
 * This does not verify the signature: only the backend can say a token is valid.
 */
export function secondsLeft(token: string): number {
  try {
    const payload = JSON.parse(
      Buffer.from(token.split(".")[1], "base64url").toString("utf8"),
    );
    const left = Math.floor(payload.exp - Date.now() / 1000);
    return left > 0 ? left : 0;
  } catch {
    return 0;
  }
}
