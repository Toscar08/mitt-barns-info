-- A daily ceiling on AI requests per account (assistant and quick add together), so one heavy
-- user or a runaway script cannot run up the AI bill. Counts per calendar day in Stockholm time.
CREATE TABLE public.ai_usage (
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  day date NOT NULL,
  requests integer NOT NULL DEFAULT 0,
  PRIMARY KEY (user_id, day)
);
REVOKE ALL ON public.ai_usage FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.ai_usage TO service_role;
ALTER TABLE public.ai_usage ENABLE ROW LEVEL SECURITY;

-- Counts one request for the caller and says whether it is within the limit. Old days are
-- cleared for the caller on the way, so the table stays small without a scheduled job.
CREATE OR REPLACE FUNCTION public.use_ai_quota(daily_limit integer) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE today date := (clock_timestamp() AT TIME ZONE 'Europe/Stockholm')::date; used integer;
BEGIN
  IF auth.uid() IS NULL THEN RETURN false; END IF;
  DELETE FROM public.ai_usage WHERE user_id = auth.uid() AND day < today;
  INSERT INTO public.ai_usage(user_id, day, requests) VALUES (auth.uid(), today, 1)
    ON CONFLICT (user_id, day) DO UPDATE SET requests = public.ai_usage.requests + 1
    RETURNING requests INTO used;
  RETURN used <= greatest(daily_limit, 0);
END;
$$;
REVOKE ALL ON FUNCTION public.use_ai_quota(integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.use_ai_quota(integer) TO authenticated;
