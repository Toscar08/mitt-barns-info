-- The PIN columns were readable and writable by the signed-in user through the table API.
-- A stolen but PIN-locked session could then remove the PIN, reset the lockout counter, or read
-- the PIN hash and try every four-digit code offline. From here on only the server reads and
-- writes them; the signed-in user keeps reading and renaming their own workspace.
REVOKE SELECT, INSERT, UPDATE ON public.workspaces FROM authenticated;
GRANT SELECT (id, owner_id, slug, display_name, activated_at, created_at, updated_at) ON public.workspaces TO authenticated;
GRANT UPDATE (slug, display_name) ON public.workspaces TO authenticated;
