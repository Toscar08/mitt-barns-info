// Small helpers for Stripe's REST API, used on the server only.

type StripeError = { error?: { message?: string; code?: string } };

/** Calls Stripe with the secret key. Throws with Stripe's own message when the call fails. */
export async function stripeApi<T>(method: "GET" | "POST" | "DELETE", path: string, body?: URLSearchParams): Promise<T> {
  const key = process.env["STRIPE_SECRET_KEY"];
  if (!key) throw new Error("STRIPE_SECRET_KEY saknas.");
  const res = await fetch(`https://api.stripe.com/v1/${path}`, {
    method,
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/x-www-form-urlencoded" },
    body: method === "GET" ? null : (body ?? null),
  });
  const json = (await res.json()) as T & StripeError;
  if (!res.ok) {
    const error = new Error(json.error?.message ?? `Stripe svarade ${res.status}`) as Error & { code?: string | undefined; status?: number };
    error.code = json.error?.code;
    error.status = res.status;
    throw error;
  }
  return json;
}

const ENDED = new Set(["canceled", "incomplete_expired"]);

/**
 * Cancels a subscription at once, so no further invoices are drawn. A subscription that has
 * already ended, or that Stripe no longer knows, counts as done.
 */
export async function cancelSubscriptionNow(id: string): Promise<void> {
  try {
    const sub = await stripeApi<{ status: string }>("GET", `subscriptions/${encodeURIComponent(id)}`);
    if (ENDED.has(sub.status)) return;
    await stripeApi("DELETE", `subscriptions/${encodeURIComponent(id)}`);
  } catch (error) {
    if ((error as { code?: string }).code === "resource_missing") return;
    throw error;
  }
}
