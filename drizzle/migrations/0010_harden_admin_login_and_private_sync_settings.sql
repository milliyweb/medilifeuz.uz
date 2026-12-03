CREATE TABLE public.admin_login_limits (source_hash text PRIMARY KEY, attempts integer NOT NULL DEFAULT 1, window_started_at timestamptz NOT NULL DEFAULT now());
GRANT ALL ON public.admin_login_limits TO service_role;
REVOKE ALL ON public.admin_login_limits FROM PUBLIC, anon, authenticated;
ALTER TABLE public.admin_login_limits ENABLE ROW LEVEL SECURITY;
CREATE INDEX admin_login_limits_window_idx ON public.admin_login_limits(window_started_at);
CREATE OR REPLACE FUNCTION public.claim_admin_login_attempt(p_source_hash text) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE n integer;
BEGIN
IF p_source_hash IS NULL OR p_source_hash !~ '^[a-f0-9]{64}$' THEN RETURN false; END IF;
DELETE FROM public.admin_login_limits WHERE window_started_at < now() - interval '1 day';
INSERT INTO public.admin_login_limits AS limits(source_hash) VALUES(p_source_hash)
ON CONFLICT(source_hash) DO UPDATE SET
 attempts = CASE WHEN limits.window_started_at <= now() - interval '15 minutes' THEN 1 ELSE least(limits.attempts + 1, 11) END,
 window_started_at = CASE WHEN limits.window_started_at <= now() - interval '15 minutes' THEN now() ELSE limits.window_started_at END
RETURNING attempts INTO n;
RETURN n <= 10;
END; $$;
REVOKE ALL ON FUNCTION public.claim_admin_login_attempt(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.claim_admin_login_attempt(text) TO service_role;
REVOKE ALL ON public.price_sync_settings FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.price_sync_settings TO service_role;