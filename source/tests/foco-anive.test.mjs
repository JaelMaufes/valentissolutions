// Guarda textual do foco do Anive no site: node --test tests/foco-anive.test.mjs
// Foco 28/12/2026 (90 dias): Box, Imob e OSC na frente; Serviços manutenção.
// Sem teste grátis e sem promessa de catraca, Wellhub automático ou cartão recorrente.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const ler = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
const vitrine = ler('../client/src/components/AnilleShowcase.tsx');
const layout = ler('../client/src/components/MarketingLayout.tsx');
const home = ler('../client/src/pages/Home.tsx');
const regiao = ler('../client/src/pages/Regiao.tsx');
const legal = ler('../client/src/pages/Legal.tsx');
const seo = ler('../client/src/lib/seo.ts');
const deploy = ler('../../.github/workflows/deploy-pages.yml');

test('OSC presente como famílias e atendidos, sem rota inventada', () => {
  for (const trecho of ['ANIVE_OSC_DEMO_URL', 'famílias e atendidos', 'organizações sociais']) {
    assert.ok(vitrine.includes(trecho), `vitrine: ${trecho}`);
  }
  assert.ok(layout.includes('Anive OSC: organizações sociais'));
  assert.ok(home.includes('Organização social (OSC)'));
  assert.ok(regiao.includes('Anive OSC'));
  assert.ok(legal.includes('Anive OSC'));
  assert.ok(!vitrine.includes('anive.sovalentis.com/osc'), 'não inventar rota /osc/ no portal');
});

test('Escola não absorve projeto social e HYROX vai em caixa alta', () => {
  for (const [nome, texto] of [['vitrine', vitrine], ['layout', layout], ['home', home], ['regiao', regiao]]) {
    assert.ok(!texto.includes('projetos sociais'), nome);
    assert.ok(!texto.includes('projeto social'), nome);
    assert.ok(!texto.includes('Hyrox'), nome);
  }
  assert.ok(vitrine.includes('CrossFit e HYROX'));
});

test('demo, garantia e Fundador; sem teste grátis nem promessa indevida', () => {
  for (const trecho of ['Demo de 30 min', 'Garantia de 7 dias', 'Programa Fundador até 31/01/2027', '30% de desconto na mensalidade', 'Sem fidelidade no plano mensal']) {
    assert.ok(vitrine.includes(trecho), trecho);
  }
  for (const [nome, texto] of [['vitrine', vitrine], ['layout', layout], ['home', home]]) {
    for (const proibido of ['teste grátis', 'Testar grátis', '14 dias', 'cobrança recorrente', 'catraca', 'Wellhub']) {
      assert.ok(!texto.includes(proibido), `${nome}: ${proibido}`);
    }
  }
  assert.ok(seo.includes('Programa Fundador até 31/01/2027'));
});

test('Box e Imob lideram menu e rodapé; Serviços não abre a lista', () => {
  const painel = layout.slice(layout.indexOf('nav-produtos-painel'));
  assert.ok(painel.indexOf('ANIVE_BOX_URL') < painel.indexOf('ANIVE_SERVICOS_URL'));
  assert.ok(painel.indexOf('ANIVE_IMOB_URL') < painel.indexOf('ANIVE_SERVICOS_URL'));
  assert.ok(painel.indexOf('ANIVE_OSC_DEMO_URL') < painel.indexOf('ANIVE_SERVICOS_URL'));
});

test('deploy valida também a rota de exclusão de dados', () => {
  assert.ok(deploy.includes('exclusao-de-dados'));
});
