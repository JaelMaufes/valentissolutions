// Guarda do visual moderno e futurista (30/12): node --test tests/design-futurista.test.mjs
// Noite #061029 sólida como base, gradiente da marca como acento, superfícies
// sólidas, foco Box > Imob > OSC, sem captura de interface, toque e movimento.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const ler = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
const home = ler('../client/src/pages/Home.tsx');
const vitrine = ler('../client/src/components/AnilleShowcase.tsx');
const css = ler('../client/src/index.css');
const bloco = css.slice(css.indexOf('Visual moderno e futurista (30/12'));

test('Noite sólida como base e gradiente da marca só como acento', () => {
  assert.ok(bloco.length > 0, 'bloco futurista presente no fim do index.css');
  assert.ok(bloco.includes('--noite: #061029'));
  assert.ok(bloco.includes('--grad-marca: linear-gradient(100deg, #ff2fd2'));
  assert.ok(bloco.includes('#6a1bff 42%') && bloco.includes('#3b5bff 72%') && bloco.includes('#00e5ff 100%'));
  assert.ok(bloco.includes('.site-header, .site-header-rolou, .site-header-aberto { background: var(--noite); backdrop-filter: none; }'));
  assert.ok(bloco.includes('.home-page .hero-section'));
  // Superfície sólida: nada de fundo translúcido nas portas e cartões da Home.
  assert.ok(!/\.hero-porta \{[^}]*background: rgba\(/.test(bloco));
  assert.ok(!/\.front-card \{[^}]*background: rgba\(/.test(bloco));
});

test('hierarquia Box, Imob e OSC e oferta intactas', () => {
  assert.ok(home.indexOf('ANIVE_BOX_URL') < home.indexOf('ANIVE_IMOB_URL'));
  assert.ok(home.indexOf('ANIVE_IMOB_URL') < home.indexOf('ANIVE_OSC_DEMO_URL'));
  assert.equal((home.match(/porta-prioritaria/g) || []).length, 3);
  assert.equal((vitrine.match(/anive-faixa-prioritaria/g) || []).length, 3);
  assert.ok(vitrine.includes('Demo de 30 min com a nossa equipe'));
  assert.ok(vitrine.includes('Garantia de 7 dias'));
  assert.ok(vitrine.includes('Um produto Valentis Solutions'));
  for (const proibido of ['resultado-desk', 'resultado-cel', 'anille-tela']) {
    assert.ok(!vitrine.includes(proibido), proibido);
    assert.ok(!bloco.includes(proibido), proibido);
  }
});

test('foco visível, toque mínimo, celular e movimento reduzido', () => {
  assert.ok(bloco.includes('outline: 3px solid #00e5ff'));
  assert.ok(bloco.includes('min-height: 72px'));
  assert.ok(bloco.includes('@media (max-width: 640px)'));
  assert.ok(bloco.includes('@media (hover: hover)'));
  assert.ok(bloco.includes('@media (prefers-reduced-motion: reduce)'));
  assert.ok(bloco.includes('animation: none !important'));
});

const aproxima = ler('../client/src/pages/Aproxima.tsx');

test('aproxima e subpáginas na Noite, sem screenshot com marca antiga', () => {
  assert.ok(bloco.includes('main .hero-section, main .subhero'));
  assert.ok(bloco.includes('.lp-aproxima .aprox-plano-destaque'));
  assert.ok(bloco.includes('.aprox-exemplo-anive'));
  // O print do dono (30/12) vinha da imagem do exemplo: ela sai da página.
  assert.ok(!aproxima.includes('cartao-exemplo'), 'screenshot antigo fora da /aproxima');
  assert.ok(aproxima.includes('/assets/anive/anive-logo-branco.svg'));
  assert.ok(aproxima.includes('Conheça o Anive'));
  assert.ok(aproxima.includes('Demo de 30 min com a nossa equipe'));
  assert.ok(aproxima.includes('garantia de 7 dias'));
  for (const proibido of ['anille', 'Anille', 'teste grátis', 'Teste grátis', '14 dias', 'sem cartão']) {
    assert.ok(!aproxima.includes(proibido), proibido);
  }
});
