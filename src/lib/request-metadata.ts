import { UAParser } from 'ua-parser-js';
import { z } from 'zod';

export function requestMetadata(headers: Headers, trustedEdge: boolean) {
  // Forwarded headers from arbitrary clients must never become visitor identities.
  const candidate = trustedEdge && !headers.has('cf-worker')
    ? (headers.get('cf-connecting-ipv6') || headers.get('cf-connecting-ip')) : null;
  const parsed = z.string().ip().safeParse(candidate);
  const ua = new UAParser((headers.get('user-agent') ?? '').slice(0, 1000)).getResult();
  const kind = ua.device.type === 'mobile' ? 'Telefon' : ua.device.type === 'tablet' ? 'Planshet' : 'Kompyuter';
  const model = [ua.device.vendor, ua.device.model].filter(Boolean).join(' ');
  return {
    ip_address: parsed.success ? parsed.data : null,
    device: ua.ua ? (model ? `${kind} · ${model}` : kind) : 'Noma’lum',
    browser: [ua.browser.name, ua.browser.version].filter(Boolean).join(' ') || 'Noma’lum',
    os: [ua.os.name, ua.os.version].filter(Boolean).join(' ') || 'Noma’lum',
  };
}

export const VisitSchema = z.object({
  path: z.enum(['/', '/dorilar', '/filiallar', '/yangiliklar', '/savatcha', '/doktor-korigi', '/login', '/admin']),
});

export const VISITOR_SITE_HOSTS = ['medilife.cloud', 'www.medilife.cloud'] as const;

/** Attribute only requests received on the real site, never forwarded host claims. */
export function visitorSiteHost(requestUrl: string): string | null {
  try {
    const url = new URL(requestUrl);
    return url.protocol === 'https:' && VISITOR_SITE_HOSTS.some(host => host === url.hostname)
      ? url.hostname : null;
  } catch { return null; }
}

export function eligibleVisitor(requestUrl: string, headers: Headers, trustedEdge: boolean, path: string) {
  const hostname = visitorSiteHost(requestUrl);
  const metadata = requestMetadata(headers, trustedEdge);
  const ua = headers.get('user-agent') ?? '';
  if (!trustedEdge || !hostname || !metadata.ip_address || path === '/admin' ||
      !ua || /bot\b|crawler|spider|headless|lighthouse|facebookexternalhit|curl\//i.test(ua)) return null;
  return { ...metadata, hostname };
}

export type VisitorGroup = {
  ip_address: string | null; visits: number; first_seen: string; last_seen: string;
  device: string; browser: string; os: string;
};