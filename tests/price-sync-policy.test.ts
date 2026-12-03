import { expect, test } from 'bun:test';
import { boundedPriceResponse, priceSourceUrl } from '../src/lib/price-sync-policy';

test('price sources require public HTTPS domains without embedded credentials', () => {
  expect(priceSourceUrl('https://pharmacy.example.com/prices.csv').hostname).toBe('pharmacy.example.com');
  for (const url of ['http://pharmacy.example.com/', 'https://user:password@pharmacy.example.com/', 'https://127.0.0.1/', 'https://2130706433/', 'https://[::1]/', 'https://localhost/', 'https://device.local/', 'https://service.internal/', 'https://pharmacy.example.com:8080/']) {
    expect(() => priceSourceUrl(url)).toThrow();
  }
});
test('price responses reject more than twenty megabytes before buffering', async () => {
  await expect(boundedPriceResponse(new Response('x', { headers: { 'content-length': String(20 * 1024 * 1024 + 1) } }))).rejects.toThrow('20 MB');
  expect(new TextDecoder().decode(await boundedPriceResponse(new Response('name,price,stock')))).toBe('name,price,stock');
});