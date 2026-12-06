<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Campaign entitlements live in protected account_trials and verified_payments tables, not owner-editable workspaces; restrictive RLS covers every private table and Storage.
- Account access is derived from database time, without recurring jobs; this preserves exact expiry without idle polling costs.
- Only authenticated admin RPC may save the actual first publication timestamp once; never start campaigns from page loads or republishing.
- A pending campaign singleton can be started atomically only while started_at is NULL; preserve existing trials and identity claims when correcting a prepublication start.
- Stripe Checkout and billing portal return URLs must match the authenticated request origin, allowing HTTPS custom domains without accepting caller-chosen redirects.
- Keep trial identity hashes in a server-only salted registry; email aliases are normalized without device fingerprinting or collection of identity documents.
- Live Stripe verification is the only paid entitlement source; test activation codes must not grant access.
- Complimentary access is stored in a separate protected grant table and checked by both access RPCs; this avoids fabricated payments or administrator privileges.
- Subscriptions: each signature-verified live `invoice.paid` stores one verified_payments row (plan monthly 5900 / yearly 54900 öre) with access_until = period end + 3 days; lifetime 49900 rows keep access_until NULL. Prices live in src/lib/pricing.ts and the payment_plan CHECK, and must change together.
- PIN lock is enforced in the database (migration 0008): restrictive pin_unlocked() policies on children, entries, tasks, documents, child_calendars and the child-documents bucket. Unlocks are per JWT session_id in pin_unlocks (15 min, extended while active) and only the server writes them; Face ID unlocks via a hashed device secret in pin_devices.
- Family sharing (migration 0009): workspace_members (editor/viewer) and single-use hashed workspace_invites, written only by server functions. Shared rows keep user_id = folder owner (owner_from_child trigger); member policies use family_role(owner) and the restrictive access policies use family_open(owner), so the owner's subscription covers members.
- AI requests (assistant, quick add) go through src/lib/redact.ts: child names, phone numbers, e-mail, personal ID and street addresses are replaced with placeholders and restored server-side. User-supplied URLs are fetched only via src/lib/safe-fetch.server.ts (DNS checked, redirects followed manually).
- AI requests are capped per account per day (migration 0010, use_ai_quota; limit in src/lib/app-access.ts). Over the cap the assistant says so and quick add falls back to rule-based sorting.
