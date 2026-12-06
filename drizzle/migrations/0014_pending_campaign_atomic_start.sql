CREATE OR REPLACE FUNCTION public.start_launch_campaign(launch_at timestamptz) RETURNS timestamptz LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE saved_at timestamptz;
BEGIN
 IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Forbidden' USING ERRCODE='42501'; END IF;
 IF launch_at IS NULL OR launch_at>clock_timestamp() THEN RAISE EXCEPTION 'Launch time must be the actual first publication time'; END IF;
 INSERT INTO public.launch_campaign(id,started_at,started_by) VALUES(true,launch_at,auth.uid())
 ON CONFLICT(id) DO UPDATE SET started_at=EXCLUDED.started_at, started_by=EXCLUDED.started_by
 WHERE public.launch_campaign.started_at IS NULL
 RETURNING started_at INTO saved_at;
 IF saved_at IS NULL THEN RAISE EXCEPTION 'Launch already started; cannot restart'; END IF;
 RETURN saved_at;
END;
$$;
REVOKE ALL ON FUNCTION public.start_launch_campaign(timestamptz) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.start_launch_campaign(timestamptz) TO authenticated;