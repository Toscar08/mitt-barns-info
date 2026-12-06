ALTER TABLE public.launch_campaign DISABLE TRIGGER launch_campaign_immutable;
UPDATE public.launch_campaign SET started_at=NULL,started_by=NULL WHERE id=true AND started_at='2026-11-02 19:17:00+00'::timestamptz;
ALTER TABLE public.launch_campaign ENABLE TRIGGER launch_campaign_immutable;
CREATE OR REPLACE FUNCTION public.prevent_launch_change() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$
BEGIN
 IF TG_OP='DELETE' OR OLD.started_at IS NOT NULL THEN
  RAISE EXCEPTION 'Permanent launch timestamp cannot be changed or removed';
 END IF;
 RETURN NEW;
END;
$$;