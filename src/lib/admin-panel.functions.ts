import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { getRequest, setResponseHeader } from "@tanstack/react-start/server";
import { requestMetadata } from "./request-metadata";

const LoginSchema = z.object({ password: z.string().min(1).max(100) });

/** Parol bilan admin panel tokenini oladi. */
export const adminPanelLogin = createServerFn({ method: "POST" })
  .inputValidator((i) => LoginSchema.parse(i))
  .handler(async ({ data }) => {
    setResponseHeader('Cache-Control', 'no-store');
    const request = getRequest();
    const ip = requestMetadata(request.headers, import.meta.env.PROD).ip_address;
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(ip ?? 'untrusted-development-source'));
    const sourceHash = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const { data: allowed, error } = await supabaseAdmin.rpc('claim_admin_login_attempt', { p_source_hash: sourceHash });
    if (error || allowed !== true) throw new Error('Kirish urinishlari cheklangan. 15 daqiqadan keyin qayta urinib ko‘ring.');
    const { createAdminToken } = await import("./admin-panel.server");
    return { token: await createAdminToken(data.password) };
  });

/** Saqlangan token hali amal qiladimi. */
export const adminPanelCheck = createServerFn({ method: "POST" })
  .inputValidator((i) => z.object({ token: z.string().max(100).optional() }).parse(i ?? {}))
  .handler(async ({ data }) => {
    setResponseHeader('Cache-Control', 'no-store');
    const { verifyAdminToken } = await import("./admin-panel.server");
    return { ok: await verifyAdminToken(data.token ?? null) };
  });
