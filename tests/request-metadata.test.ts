import { expect, test } from 'bun:test';
import { requestMetadata, VisitSchema, visitorSiteHost, eligibleVisitor } from '../src/lib/request-metadata';

test('order IP comes from the trusted edge, not arbitrary forwarded headers', () => {
  const headers = new Headers({ 'cf-connecting-ip': '203.0.113.7', 'x-forwarded-for': '192.0.2.9' });
  expect(requestMetadata(headers, true).ip_address).toBe('203.0.113.7');
  expect(requestMetadata(headers, false).ip_address).toBeNull();
  expect(requestMetadata(new Headers({ 'x-forwarded-for': '192.0.2.9' }), true).ip_address).toBeNull();
});
test('device and browser are identified without asking the visitor', () => {
  const headers = new Headers({ 'user-agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1' });
  const result = requestMetadata(headers, false);
  expect(result.device).toBe('Telefon · Apple iPhone');
  expect(result.browser).toBe('Mobile Safari 17.0');
  expect(result.os).toBe('iOS 17.0');
});
test('invalid IP and worker subrequest attribution remain unknown', () => {
  expect(requestMetadata(new Headers({ 'cf-connecting-ip': 'bad' }), true).ip_address).toBeNull();
  expect(requestMetadata(new Headers({ 'cf-connecting-ip': '203.0.113.7', 'cf-worker': 'example.com' }), true).ip_address).toBeNull();
});
test('visit paths cannot contain personal query strings', () => {
  expect(VisitSchema.safeParse({ path: '/dorilar' }).success).toBe(true);
  expect(VisitSchema.safeParse({ path: '/login?token=secret' }).success).toBe(false);
});

const visitorHeaders = new Headers({ 'cf-connecting-ip': '203.0.113.7', 'user-agent': 'Mozilla/5.0 Safari/604.1' });
test('only medilife.cloud and its www hostname count as site visits', () => {
  expect(eligibleVisitor('https://medilife.cloud/_serverFn/a', visitorHeaders, true, '/')?.hostname).toBe('medilife.cloud');
  expect(visitorSiteHost('https://www.medilife.cloud/')).toBe('www.medilife.cloud');
  for (const host of ['id-preview--example.lovable.app', 'id-preview-6--example.lovable.app', 'medilifeuz.lovable.app', 'medilife.cloud.evil.test', 'localhost:8080']) {
    expect(eligibleVisitor(`https://${host}/`, visitorHeaders, true, '/')).toBeNull();
  }
});
test('unknown IPs and development requests never count as real-domain visits', () => {
  expect(eligibleVisitor('https://medilife.cloud/', visitorHeaders, false, '/')).toBeNull();
  expect(eligibleVisitor('https://medilife.cloud/', new Headers({ 'user-agent': 'Mozilla/5.0' }), true, '/')).toBeNull();
  expect(visitorSiteHost('http://medilife.cloud/')).toBeNull();
});
test('forwarded hostname cannot attribute a preview visit to the real site', () => {
  const headers = new Headers(visitorHeaders);
  headers.set('x-forwarded-host', 'medilife.cloud');
  headers.set('origin', 'https://medilife.cloud');
  expect(eligibleVisitor('https://preview--example.lovable.app/', headers, true, '/')).toBeNull();
});
test('admin and identifiable automated requests are not visitor entries', () => {
  expect(eligibleVisitor('https://medilife.cloud/', visitorHeaders, true, '/admin')).toBeNull();
  const headers = new Headers(visitorHeaders);
  headers.set('user-agent', 'Googlebot/2.1');
  expect(eligibleVisitor('https://medilife.cloud/', headers, true, '/')).toBeNull();
});