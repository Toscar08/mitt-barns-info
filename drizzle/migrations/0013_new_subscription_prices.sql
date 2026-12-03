ALTER TABLE public.verified_payments DROP CONSTRAINT payment_plan;
ALTER TABLE public.verified_payments ADD CONSTRAINT payment_plan CHECK (
  ((plan = 'lifetime') AND (amount_cents = 49900) AND (access_until IS NULL))
  OR ((plan = 'monthly') AND (amount_cents = 5900) AND (access_until IS NOT NULL))
  OR ((plan = 'yearly') AND (amount_cents = 54900) AND (access_until IS NOT NULL))
);