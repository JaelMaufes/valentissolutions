// Teste textual das páginas legais: node --test tests/legal.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const ler = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
const legal = ler('../client/src/pages/Legal.tsx');
const app = ler('../client/src/App.tsx');
const seo = ler('../client/src/lib/seo.ts');
const layout = ler('../client/src/components/MarketingLayout.tsx');

test('rota de exclusão de dados ligada em app, SEO e rodapé', () => {
  assert.ok(app.includes('path="/exclusao-de-dados" component={DataDeletion}'));
  assert.ok(seo.includes('caminho: "/exclusao-de-dados"'));
  assert.ok(layout.includes('<Link href="/exclusao-de-dados">Exclusão de dados</Link>'));
  assert.ok(legal.includes('<Link href="/exclusao-de-dados">Exclusão de dados</Link>'));
});

test('privacidade cobre Anive, WhatsApp, IA e subprocessadores', () => {
  for (const trecho of ['Sistema Anive', 'WhatsApp', 'inteligência artificial', 'operadora', 'controladora', 'Supabase', 'Cloudflare', 'Meta/WhatsApp', 'Resend', 'gov.br', 'menores']) {
    assert.ok(legal.includes(trecho), trecho);
  }
});

test('exclusão explica pedido, prazos e retenção legal', () => {
  for (const trecho of ['juridico@sovalentis.com', 'em até 15 dias', 'em até 30 dias', 'obrigação legal', 'cópias de segurança', 'Não envie senha']) {
    assert.ok(legal.includes(trecho), trecho);
  }
});
