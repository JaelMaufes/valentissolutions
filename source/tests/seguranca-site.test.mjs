// Testes textuais de segurança do site: node --test tests/seguranca-site.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const ler = (caminho) => readFileSync(new URL(caminho, import.meta.url), 'utf8');

test('security.txt presente nos dois endereços do site e nos cartões', () => {
  for (const caminho of [
    '../client/public/.well-known/security.txt',
    '../client/public/security.txt',
    '../cartoes/publico/.well-known/security.txt',
  ]) {
    const texto = ler(caminho);
    assert.match(texto, /^Contact: mailto:contato@sovalentis\.com$/m, caminho);
    assert.match(texto, /^Expires: \d{4}-\d{2}-\d{2}T/m, caminho);
  }
});

test('cabeçalhos do site e dos cartões mantêm as travas', () => {
  const site = ler('../client/public/_headers');
  for (const trava of ['frame-ancestors', 'X-Content-Type-Options: nosniff', 'Referrer-Policy:', 'Permissions-Policy:', 'Strict-Transport-Security:']) {
    assert.ok(site.includes(trava), trava);
  }
  const cartoes = ler('../cartoes/publico/_headers');
  for (const trava of ['frame-ancestors', 'X-Content-Type-Options: nosniff', 'Referrer-Policy:', 'Permissions-Policy:', 'Strict-Transport-Security:']) {
    assert.ok(cartoes.includes(trava), trava);
  }
});
