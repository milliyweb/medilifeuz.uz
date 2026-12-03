import { afterAll, expect, test } from 'bun:test';
import { createAdminToken, verifyAdminToken } from '../src/lib/admin-panel.server';

const previousPassword = process.env['ADMIN_PANEL_PASSWORD'];
const previousSecret = process.env['ADMIN_PANEL_SECRET'];
afterAll(() => {
  if (previousPassword === undefined) delete process.env['ADMIN_PANEL_PASSWORD'];
  else process.env['ADMIN_PANEL_PASSWORD'] = previousPassword;
  if (previousSecret === undefined) delete process.env['ADMIN_PANEL_SECRET'];
  else process.env['ADMIN_PANEL_SECRET'] = previousSecret;
});

test('admin login fails closed when the password is not configured', async () => {
  delete process.env['ADMIN_PANEL_PASSWORD'];
  await expect(createAdminToken('not-a-real-password')).rejects.toThrow('Admin paroli sozlanmagan');
});
test('admin login requires the configured password and dedicated signing key', async () => {
  process.env['ADMIN_PANEL_PASSWORD'] = 'test-only-admin-password';
  delete process.env['ADMIN_PANEL_SECRET'];
  await expect(createAdminToken('test-only-admin-password')).rejects.toThrow('Admin himoyasi sozlanmagan');
  process.env['ADMIN_PANEL_SECRET'] = 'test-only-signing-key-at-least-32-characters';
  await expect(createAdminToken('incorrect')).rejects.toThrow("Parol noto'g'ri");
});
test('admin tokens reject modification, extra segments and expiration', async () => {
  const token = await createAdminToken('test-only-admin-password');
  expect(await verifyAdminToken(token)).toBe(true);
  expect(await verifyAdminToken(`${token}.extra`)).toBe(false);
  const [, sig] = token.split('.');
  expect(await verifyAdminToken(`1000000000000.${sig}`)).toBe(false);
  expect(await verifyAdminToken(`${Date.now() + 13 * 60 * 60 * 1000}.${sig}`)).toBe(false);
  expect(await verifyAdminToken(token.slice(0, -2) + 'XX')).toBe(false);
  expect(await verifyAdminToken(null)).toBe(false);
});