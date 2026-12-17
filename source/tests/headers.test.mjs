// Teste textual dos cabeçalhos do Cloudflare Pages: node --test tests/headers.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const headers = readFileSync(new URL('../client/public/_headers', import.meta.url), 'utf8');
const csp = headers.match(/^\s+Content-Security-Policy: (.+)$/m)?.[1] ?? '';

test('CSP completa aplicada, sem Report-Only', () => {
  assert.ok(csp.includes("default-src 'self'"));
  assert.ok(!headers.includes('Content-Security-Policy-Report-Only:'));
});

test('diretivas de trava presentes e sem unsafe-eval', () => {
  for (const d of ["frame-ancestors 'none'", "base-uri 'self'", "object-src 'none'", "form-action 'self'", 'upgrade-insecure-requests']) {
    assert.ok(csp.includes(d), d);
  }
  assert.ok(!csp.includes("'unsafe-eval'"));
});

test('origens que o site usa continuam liberadas', () => {
  for (const origem of [
    'https://www.googletagmanager.com',
    'https://static.cloudflareinsights.com',
    'https://fonts.googleapis.com',
    'https://fonts.gstatic.com',
    'https://api.staticforms.dev',
    'https://tfrfatehckwpctypdudt.supabase.co',
    'https://placardovoto.com',
    'https://api.rss2json.com',
  ]) {
    assert.ok(csp.includes(origem), origem);
  }
});
