// Checks account deletion and the Stripe webhook against a fake Stripe and a fake database.
// Nothing real is called. Run: node tests/check-payment-lifecycle.mjs
import { build } from "esbuild";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

const root = path.resolve(import.meta.dirname, "..");
const stubs = {
  "@tanstack/react-router": "export const createFileRoute = () => (config) => config;",
  "@tanstack/react-start":
    "export const createServerFn = () => { const b = { middleware: () => b, inputValidator: (v) => { b.v = v; return b; }, handler: (fn) => (input) => fn({ ...input, data: b.v(input.data) }) }; return b; };",
  "@/integrations/supabase/auth-middleware": "export const requireSupabaseAuth = {};",
  "@/integrations/supabase/client.server": "export const supabaseAdmin = new Proxy({}, { get: (_, key) => globalThis.__db[key] });",
  "@/lib/pin-attempt.server": "export const attemptPin = async (_u, pin) => ({ ok: pin === '1234', locked: false });",
};

const bundle = async (entry) => {
  const out = path.join(mkdtempSync(path.join(tmpdir(), "bm-")), "out.mjs");
  await build({
    entryPoints: [path.join(root, entry)],
    bundle: true,
    format: "esm",
    platform: "node",
    outfile: out,
    logLevel: "silent",
    plugins: [
      {
        name: "stubs",
        setup(b) {
          b.onResolve({ filter: /.*/ }, (args) => {
            if (stubs[args.path]) return { path: args.path, namespace: "stub" };
            if (args.path.startsWith("@/")) {
              return { path: path.join(root, "src", args.path.slice(2)) + (args.path.endsWith(".tsx") ? "" : ".ts") };
            }
            return undefined;
          });
          b.onLoad({ filter: /.*/, namespace: "stub" }, (args) => ({ contents: stubs[args.path], loader: "js" }));
        },
      },
    ],
  });
  return import(pathToFileURL(out).href);
};

// A tiny fake of the parts of the Supabase client the code uses. Every call is recorded.
function fakeDb(tables) {
  const log = [];
  const from = (table) => {
    const q = { table, op: "select", filters: [], patch: null };
    const rows = () =>
      (tables[table] ?? []).filter((row) =>
        q.filters.every(([kind, col, val]) =>
          kind === "eq" ? row[col] === val : kind === "is" ? row[col] === val : kind === "not-null" ? row[col] != null : kind === "gt" ? row[col] > val : true,
        ),
      );
    const run = () => {
      log.push({ table, op: q.op, filters: q.filters, patch: q.patch });
      if (q.op === "update") for (const row of rows()) Object.assign(row, q.patch);
      if (q.op === "delete") tables[table] = (tables[table] ?? []).filter((row) => !rows().includes(row));
      return { data: rows(), error: null };
    };
    const chain = {
      select: () => chain,
      update: (patch) => ((q.op = "update"), (q.patch = patch), chain),
      delete: () => ((q.op = "delete"), chain),
      eq: (c, v) => (q.filters.push(["eq", c, v]), chain),
      is: (c, v) => (q.filters.push(["is", c, v]), chain),
      gt: (c, v) => (q.filters.push(["gt", c, v]), chain),
      not: (c) => (q.filters.push(["not-null", c]), chain),
      maybeSingle: async () => ({ data: run().data[0] ?? null, error: null }),
      then: (resolve) => resolve(run()),
    };
    return chain;
  };
  return {
    log,
    tables,
    from,
    storage: { from: () => ({ list: async () => ({ data: [], error: null }), remove: async () => ({ error: null }) }) },
    auth: { admin: { deleteUser: async (id) => (log.push({ op: "deleteUser", id }), { error: null }) } },
  };
}

// A fake Stripe. Answers by "METHOD path".
function fakeStripe(routes) {
  const calls = [];
  globalThis.fetch = async (url, init) => {
    const key = `${init.method} ${String(url).replace("https://api.stripe.com/v1/", "")}`;
    calls.push(key);
    const [status, body] = routes[key] ?? [404, { error: { code: "resource_missing", message: "No such" } }];
    return new Response(JSON.stringify(body), { status });
  };
  return calls;
}

process.env.STRIPE_SECRET_KEY = "sk_test_fake";
process.env.STRIPE_WEBHOOK_SECRET = "whsec_fake";
const USER = "11111111-1111-4111-8111-111111111111";

// ---------- Account deletion ----------
globalThis.__db = fakeDb({});
const account = await bundle("src/lib/account.functions.ts");

{
  const db = (globalThis.__db = fakeDb({
    workspaces: [{ owner_id: USER, pin_hash: null }],
    verified_payments: [
      { user_id: USER, provider_subscription: "sub_1" },
      { user_id: USER, provider_subscription: "sub_1" },
      { user_id: USER, provider_subscription: null },
    ],
  }));
  const calls = fakeStripe({ "GET subscriptions/sub_1": [200, { status: "active" }], "DELETE subscriptions/sub_1": [200, { status: "canceled" }] });
  const result = await account.deleteMyAccount({ data: { confirm: "RADERA" }, context: { userId: USER } });
  assert.deepEqual(result, { ok: true });
  assert.deepEqual(calls, ["GET subscriptions/sub_1", "DELETE subscriptions/sub_1"], "an active subscription is cancelled once");
  assert.ok(db.log.some((c) => c.op === "deleteUser"), "the login is deleted afterwards");
  console.log("ok  deletion cancels an active subscription before deleting");
}

{
  const db = (globalThis.__db = fakeDb({ workspaces: [{ owner_id: USER, pin_hash: null }], verified_payments: [{ user_id: USER, provider_subscription: "sub_2" }] }));
  fakeStripe({ "GET subscriptions/sub_2": [500, { error: { message: "Stripe down" } }] });
  const result = await account.deleteMyAccount({ data: { confirm: "RADERA" }, context: { userId: USER } });
  assert.deepEqual(result, { ok: false, error: "subscription" });
  assert.ok(!db.log.some((c) => c.op === "deleteUser" || c.op === "delete"), "nothing is deleted when Stripe fails");
  console.log("ok  deletion stops, and deletes nothing, when the subscription cannot be cancelled");
}

{
  globalThis.__db = fakeDb({ workspaces: [{ owner_id: USER, pin_hash: null }], verified_payments: [{ user_id: USER, provider_subscription: "sub_3" }] });
  const calls = fakeStripe({ "GET subscriptions/sub_3": [200, { status: "canceled" }] });
  assert.deepEqual(await account.deleteMyAccount({ data: { confirm: "RADERA" }, context: { userId: USER } }), { ok: true });
  assert.deepEqual(calls, ["GET subscriptions/sub_3"], "an ended subscription is not cancelled again");
  globalThis.__db = fakeDb({ workspaces: [{ owner_id: USER, pin_hash: null }], verified_payments: [{ user_id: USER, provider_subscription: "sub_gone" }] });
  fakeStripe({});
  assert.deepEqual(await account.deleteMyAccount({ data: { confirm: "RADERA" }, context: { userId: USER } }), { ok: true });
  console.log("ok  an ended or unknown subscription does not block deletion");
}

{
  const db = (globalThis.__db = fakeDb({ workspaces: [{ owner_id: USER, pin_hash: "pbkdf2$x" }], verified_payments: [{ user_id: USER, provider_subscription: "sub_4" }] }));
  const calls = fakeStripe({});
  assert.deepEqual(await account.deleteMyAccount({ data: { confirm: "RADERA" }, context: { userId: USER } }), { ok: false, error: "pin_required" });
  assert.deepEqual(await account.deleteMyAccount({ data: { confirm: "RADERA", pin: "0000" }, context: { userId: USER } }), { ok: false, error: "wrong_pin" });
  assert.deepEqual(calls, [], "Stripe is not touched before the PIN is right");
  assert.ok(!db.log.some((c) => c.op === "deleteUser"));
  console.log("ok  the PIN is required before anything happens");
}

// ---------- Webhook ----------
const webhook = await bundle("src/routes/api/public/stripe-webhook.ts");
const POST = webhook.Route.server.handlers.POST;

async function send(type, object) {
  const body = JSON.stringify({ type, data: { object } });
  const t = Math.floor(Date.now() / 1000);
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(process.env.STRIPE_WEBHOOK_SECRET), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = Buffer.from(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`${t}.${body}`))).toString("hex");
  const res = await POST({ request: new Request("https://x/api/public/stripe-webhook", { method: "POST", body, headers: { "stripe-signature": `t=${t},v1=${sig}` } }) });
  return { status: res.status, text: await res.text() };
}

const future = new Date(Date.now() + 20 * 86400000).toISOString();
const past = new Date(Date.now() - 86400000).toISOString();

{
  const db = (globalThis.__db = fakeDb({
    verified_payments: [
      { provider_subscription: "sub_9", access_until: future, revoked_at: null },
      { provider_subscription: "sub_9", access_until: past, revoked_at: null },
      { provider_subscription: "sub_other", access_until: future, revoked_at: null },
    ],
  }));
  assert.equal((await send("customer.subscription.deleted", { id: "sub_9", livemode: true })).status, 200);
  const [current, old, other] = db.tables.verified_payments;
  assert.ok(new Date(current.access_until) <= new Date(), "access ends now");
  assert.equal(old.access_until, past, "an older period is left as it was");
  assert.equal(other.access_until, future, "other subscriptions are untouched");
  console.log("ok  an ended subscription ends access at once");
}

{
  const db = (globalThis.__db = fakeDb({ verified_payments: [{ provider_subscription: "sub_t", access_until: future, revoked_at: null }] }));
  assert.equal((await send("customer.subscription.deleted", { id: "sub_t", livemode: false })).text, "test mode ignored");
  assert.equal(db.tables.verified_payments[0].access_until, future);
  console.log("ok  test-mode events change nothing");
}

{
  const db = (globalThis.__db = fakeDb({ verified_payments: [{ provider_reference: "in_1", revoked_at: null }, { provider_reference: "in_2", revoked_at: null }] }));
  await send("charge.refunded", { id: "ch_1", livemode: true, refunded: false, invoice: "in_1" });
  assert.equal(db.tables.verified_payments[0].revoked_at, null, "a partial refund keeps access");
  await send("charge.refunded", { id: "ch_1", livemode: true, refunded: true, invoice: "in_1" });
  assert.ok(db.tables.verified_payments[0].revoked_at, "a full refund revokes that invoice");
  assert.equal(db.tables.verified_payments[1].revoked_at, null, "other invoices keep access");
  console.log("ok  a full refund revokes the refunded invoice only (older API: invoice on the charge)");
}

{
  const db = (globalThis.__db = fakeDb({ verified_payments: [{ provider_reference: "in_5", revoked_at: null }] }));
  const calls = fakeStripe({ "GET invoice_payments?payment[type]=payment_intent&payment[payment_intent]=pi_5&limit=1": [200, { data: [{ invoice: "in_5" }] }] });
  assert.equal((await send("charge.refunded", { id: "ch_5", livemode: true, refunded: true, payment_intent: "pi_5" })).status, 200);
  assert.equal(calls.length, 1);
  assert.ok(db.tables.verified_payments[0].revoked_at, "the invoice is found from the payment intent");
  fakeStripe({ "GET invoice_payments?payment[type]=payment_intent&payment[payment_intent]=pi_6&limit=1": [503, { error: { message: "down" } }] });
  assert.equal((await send("charge.refunded", { id: "ch_6", livemode: true, refunded: true, payment_intent: "pi_6" })).status, 500, "Stripe retries after a passing fault");
  console.log("ok  a full refund is found through the payment intent (newer API), and retried on faults");
}

{
  globalThis.__db = fakeDb({});
  const body = JSON.stringify({ type: "charge.refunded", data: { object: {} } });
  const res = await POST({ request: new Request("https://x", { method: "POST", body, headers: { "stripe-signature": `t=${Math.floor(Date.now() / 1000)},v1=00` } }) });
  assert.equal(res.status, 400);
  console.log("ok  unsigned events are refused");
}

console.log("All payment lifecycle checks passed.");
