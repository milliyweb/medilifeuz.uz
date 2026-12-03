import { createServerFn } from '@tanstack/react-start';
import { getRequest, setResponseHeader } from '@tanstack/react-start/server';
import { z } from 'zod';
import { requireAdminPanel } from './admin-middleware';
import { eligibleVisitor, visitorSiteHost, VISITOR_SITE_HOSTS, VisitSchema, type VisitorGroup } from './request-metadata';

export const adminOrdersWithMetadata = createServerFn({ method: 'POST' })
  .middleware([requireAdminPanel])
  .handler(async () => {
    setResponseHeader('Cache-Control', 'no-store');
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const { data, error } = await supabaseAdmin.from('orders')
      .select('*, order_items(*), order_request_metadata(ip_address, device, browser, os)')
      .order('created_at', { ascending: false }).limit(1000);
    if (error) throw new Error('Buyurtmalar olinmadi');
    return (data ?? []).map(order => ({
      ...order,
      order_request_metadata: order.order_request_metadata ? {
        ...order.order_request_metadata,
        ip_address: typeof order.order_request_metadata.ip_address === 'string' ? order.order_request_metadata.ip_address : null,
      } : null,
    }));
  });

export const recordVisit = createServerFn({ method: 'POST' })
  .inputValidator((input) => VisitSchema.parse(input))
  .handler(async ({ data }) => {
    setResponseHeader('Cache-Control', 'no-store');
    const request = getRequest();
    const metadata = eligibleVisitor(request.url, request.headers, import.meta.env.PROD, data.path);
    // Do not label development/preview or unattributable requests as real site visits.
    if (!metadata) return { ok: true, welcome: visitorSiteHost(request.url) ? false : null };
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const { error } = await supabaseAdmin.from('visitor_access_logs').insert({ ...metadata, path: data.path });
    if (error) throw new Error('Tashrif saqlanmadi');
    let welcome: boolean | null = null;
    if (metadata.ip_address && data.path !== '/admin' && data.path !== '/login') {
      const { data: claimed, error: claimError } = await supabaseAdmin.rpc('claim_visitor_welcome', { p_ip: metadata.ip_address });
      welcome = !claimError && claimed === true;
    } else if (metadata.ip_address) {
      welcome = false;
    }
    return { ok: true, welcome };
  });

export const adminVisitorGroups = createServerFn({ method: 'POST' })
  .middleware([requireAdminPanel])
  .inputValidator((input) => z.object({ search: z.string().max(64).default(''), page: z.number().int().min(0).max(100000).default(0) }).parse(input))
  .handler(async ({ data }) => {
    setResponseHeader('Cache-Control', 'no-store');
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const { data: result, error } = await supabaseAdmin.rpc('admin_visitor_ip_groups', { p_search: data.search, p_page: data.page });
    if (error) throw new Error('Kirishlar ro‘yxati olinmadi');
    return result as unknown as { rows: VisitorGroup[]; total: number };
  });

export const adminVisitorHistory = createServerFn({ method: 'POST' })
  .middleware([requireAdminPanel])
  .inputValidator((input) => z.object({ ip: z.string().ip().nullable(), page: z.number().int().min(0).max(100000).default(0) }).parse(input))
  .handler(async ({ data }) => {
    setResponseHeader('Cache-Control', 'no-store');
    if (data.ip === null) return { rows: [], total: 0 };
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    let query = supabaseAdmin.from('visitor_access_logs').select('id, path, device, browser, os, created_at', { count: 'exact' })
      .in('hostname', [...VISITOR_SITE_HOSTS])
      .eq('ip_address', data.ip)
      .order('created_at', { ascending: false }).order('id', { ascending: false })
      .range(data.page * 50, data.page * 50 + 49);
    const { data: rows, error, count } = await query;
    if (error) throw new Error('Kirish tarixi olinmadi');
    return { rows: rows ?? [], total: count ?? 0 };
  });