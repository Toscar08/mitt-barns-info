/** Stripe return URLs must use the origin of the authenticated request, never a caller-selected site. */
export function paymentOrigin(candidate: string, requestUrl: string): string {
  const requested = new URL(candidate);
  const current = new URL(requestUrl);
  const secure = current.protocol === "https:";
  const local = current.protocol === "http:" && current.hostname === "localhost";
  if ((!secure && !local) || requested.origin !== current.origin || candidate !== requested.origin) {
    throw new Error("Ogiltig sidadress. Ladda om sidan och försök igen.");
  }
  return current.origin;
}