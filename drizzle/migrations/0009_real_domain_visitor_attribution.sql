ALTER TABLE public.visitor_access_logs ADD COLUMN hostname text;
COMMENT ON COLUMN public.visitor_access_logs.hostname IS 'Server-observed request hostname. NULL means legacy/unattributed; never infer a site for old records.';
CREATE INDEX visitor_access_logs_site_ip_time ON public.visitor_access_logs(hostname, ip_address, created_at DESC, id DESC) WHERE hostname IN ('medilife.cloud', 'www.medilife.cloud') AND ip_address IS NOT NULL;
CREATE OR REPLACE FUNCTION public.admin_visitor_ip_groups(p_search text DEFAULT '', p_page integer DEFAULT 0)
RETURNS jsonb LANGUAGE sql STABLE SECURITY INVOKER SET search_path = public AS $$
 WITH grouped AS (
 SELECT host(ip_address) AS ip_address, count(*) AS visits, min(created_at) AS first_seen, max(created_at) AS last_seen,
 (array_agg(device ORDER BY created_at DESC, id DESC))[1] AS device,
 (array_agg(browser ORDER BY created_at DESC, id DESC))[1] AS browser,
 (array_agg(os ORDER BY created_at DESC, id DESC))[1] AS os
 FROM public.visitor_access_logs
 WHERE hostname IN ('medilife.cloud', 'www.medilife.cloud') AND ip_address IS NOT NULL
 AND (p_search = '' OR position(lower(p_search) in lower(host(ip_address))) > 0)
 GROUP BY ip_address
 ), page_rows AS (SELECT * FROM grouped ORDER BY last_seen DESC, ip_address LIMIT 50 OFFSET greatest(0, least(p_page, 100000)) * 50)
 SELECT jsonb_build_object('rows', coalesce((SELECT jsonb_agg(to_jsonb(p) ORDER BY p.last_seen DESC, p.ip_address) FROM page_rows p), '[]'::jsonb), 'total', (SELECT count(*) FROM grouped));
$$;
REVOKE ALL ON FUNCTION public.admin_visitor_ip_groups(text, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_visitor_ip_groups(text, integer) TO service_role;