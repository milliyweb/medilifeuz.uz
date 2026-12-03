import { expect, test } from 'bun:test';
import { createClient } from '@supabase/supabase-js';

const url = process.env['SUPABASE_URL'];
const key = process.env['SUPABASE_SERVICE_ROLE_KEY'];
const databaseTest = url && key ? test : test.skip;

databaseTest('admin login allows ten attempts in fifteen minutes and rejects the eleventh', async () => {
  if (!url || !key) throw new Error('Missing test configuration');
  const client = createClient(url, key, { auth: { persistSession: false } });
  const hash = Array.from(crypto.getRandomValues(new Uint8Array(32)), b => b.toString(16).padStart(2, '0')).join('');
  try {
    const results = await Promise.all(Array.from({ length: 11 }, () => client.rpc('claim_admin_login_attempt', { p_source_hash: hash })));
    expect(results.every(result => result.error === null)).toBe(true);
    expect(results.filter(result => result.data === true)).toHaveLength(10);
    expect(results.filter(result => result.data === false)).toHaveLength(1);
    const expired = await client.from('admin_login_limits').update({ window_started_at: new Date(Date.now() - 16 * 60 * 1000).toISOString() }).eq('source_hash', hash);
    expect(expired.error).toBeNull();
    const next = await client.rpc('claim_admin_login_attempt', { p_source_hash: hash });
    expect(next.error).toBeNull();
    expect(next.data).toBe(true);
  } finally {
    const removed = await client.from('admin_login_limits').delete().eq('source_hash', hash);
    expect(removed.error).toBeNull();
  }
});