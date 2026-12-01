import { expect, test } from 'bun:test';
import { createClient } from '@supabase/supabase-js';

const url = process.env['SUPABASE_URL'];
const key = process.env['SUPABASE_SERVICE_ROLE_KEY'];
const databaseTest = url && key ? test : test.skip;

databaseTest('real-site IP groups exclude preview and legacy logs even with a valid IP', async () => {
  if (!url || !key) throw new Error('Missing test configuration');
  const client = createClient(url, key, { auth: { persistSession: false } });
  const bytes = crypto.getRandomValues(new Uint8Array(2));
  const ip = `198.18.${bytes[0] ?? 0}.${bytes[1] ?? 0}`;
  const ids = [crypto.randomUUID(), crypto.randomUUID(), crypto.randomUUID()] as const;
  try {
    const inserted = await client.from('visitor_access_logs').insert([
      { id: ids[0], ip_address: ip, hostname: 'id-preview--test.lovable.app', path: '/dorilar' },
      { id: ids[1], ip_address: ip, hostname: null, path: '/' },
      { id: ids[2], ip_address: null, hostname: 'medilife.cloud', path: '/' },
    ]);
    expect(inserted.error).toBeNull();
    const groups = await client.rpc('admin_visitor_ip_groups', { p_search: ip, p_page: 0 });
    expect(groups.error).toBeNull();
    expect(groups.data).toEqual({ rows: [], total: 0 });
    const visible = await client.from('visitor_access_logs').select('id')
      .in('hostname', ['medilife.cloud', 'www.medilife.cloud']).eq('ip_address', ip);
    expect(visible.error).toBeNull();
    expect(visible.data).toEqual([]);
  } finally {
    const removed = await client.from('visitor_access_logs').delete().in('id', ids);
    expect(removed.error).toBeNull();
  }
});