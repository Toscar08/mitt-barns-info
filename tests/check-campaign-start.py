"""Exercise the applied start/immutability SQL in a temporary, rolled-back fixture."""
from pathlib import Path
import re
import subprocess

start = Path("drizzle/migrations/0014_pending_campaign_atomic_start.sql").read_text()
guard = Path("drizzle/migrations/0015_correct_unpublished_campaign_guard.sql").read_text()
functions = []
for source, name in [(start, "start_launch_campaign"), (guard, "prevent_launch_change")]:
    match = re.search(r"CREATE OR REPLACE FUNCTION public\." + name + r"\(.*?\$\$;", source, re.S)
    if match is None:
        raise RuntimeError("Missing applied function " + name)
    functions.append(match.group().replace("public.", "pg_temp.").replace("auth.uid()", "pg_temp.actor()"))

sql = """
BEGIN;
CREATE TEMP TABLE launch_campaign(id boolean PRIMARY KEY, started_at timestamptz, started_by uuid);
CREATE FUNCTION pg_temp.actor() RETURNS uuid LANGUAGE sql AS $$ SELECT CASE WHEN current_setting('test.admin')='true' THEN '00000000-0000-4000-8000-000000000001'::uuid ELSE NULL END $$;
CREATE FUNCTION pg_temp.has_role(uuid,text) RETURNS boolean LANGUAGE sql AS $$ SELECT current_setting('test.admin')='true' $$;
SELECT set_config('test.admin','false',true);
""" + "\n".join(functions) + """
CREATE TRIGGER immutable BEFORE UPDATE OR DELETE ON launch_campaign FOR EACH ROW EXECUTE FUNCTION pg_temp.prevent_launch_change();
INSERT INTO launch_campaign VALUES(true,NULL,NULL);
DO $$ BEGIN
 BEGIN PERFORM pg_temp.start_launch_campaign(now()); RAISE EXCEPTION 'nonadmin started campaign'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
SELECT set_config('test.admin','true',true);
DO $$ BEGIN
 BEGIN PERFORM pg_temp.start_launch_campaign(now()+interval '1 day'); RAISE EXCEPTION 'future launch accepted'; EXCEPTION WHEN raise_exception THEN IF SQLERRM='future launch accepted' THEN RAISE; END IF; END;
END $$;
DO $$ DECLARE saved timestamptz; BEGIN
 saved:=pg_temp.start_launch_campaign(now());
 IF saved IS DISTINCT FROM now() THEN RAISE EXCEPTION 'actual launch time changed'; END IF;
 IF (SELECT started_at FROM launch_campaign WHERE id=true) IS DISTINCT FROM saved THEN RAISE EXCEPTION 'pending singleton failed to start'; END IF;
 BEGIN PERFORM pg_temp.start_launch_campaign(now()); RAISE EXCEPTION 'restart accepted'; EXCEPTION WHEN raise_exception THEN IF SQLERRM='restart accepted' THEN RAISE; END IF; END;
 BEGIN UPDATE launch_campaign SET started_at=NULL WHERE id=true; RAISE EXCEPTION 'saved launch cleared'; EXCEPTION WHEN raise_exception THEN IF SQLERRM='saved launch cleared' THEN RAISE; END IF; END;
 BEGIN DELETE FROM launch_campaign WHERE id=true; RAISE EXCEPTION 'saved launch deleted'; EXCEPTION WHEN raise_exception THEN IF SQLERRM='saved launch deleted' THEN RAISE; END IF; END;
END $$;
ROLLBACK;
"""
subprocess.run(["psql", "-X", "-v", "ON_ERROR_STOP=1"], input=sql, text=True, check=True, stdout=subprocess.DEVNULL)
print("Passed admin-only start, pending singleton, exact timestamp, future-time rejection and permanent restart/reset/delete protection; fixtures rolled back.")