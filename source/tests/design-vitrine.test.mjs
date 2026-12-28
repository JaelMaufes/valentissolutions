// Guarda do design da Home/vitrine: node --test tests/design-vitrine.test.mjs
// Paleta contida na Noite #061029, foco Box > Imob > OSC, Valentis Solutions
// assina, sem captura de interface, foco visível, toque e movimento reduzido.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const ler = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
const home = ler('../client/src/pages/Home.tsx');
const vitrine = ler('../client/src/components/AnilleShowcase.tsx');
const css = ler('../client/src/index.css');
const bloco = css.slice(css.indexOf('Home e vitrine (28/12)'));

test('foco Box, Imob e OSC nesta ordem, com Valentis Solutions assinando', () => {
  assert.ok(home.indexOf('ANIVE_BOX_URL') < home.indexOf('ANIVE_IMOB_URL'));
  assert.ok(home.indexOf('ANIVE_IMOB_URL') < home.indexOf('ANIVE_OSC_DEMO_URL'));
  assert.ok(vitrine.indexOf('ANIVE_BOX_URL') < vitrine.indexOf('ANIVE_IMOB_URL'));
  assert.ok(vitrine.indexOf('ANIVE_IMOB_URL') < vitrine.indexOf('ANIVE_OSC_DEMO_URL'));
  assert.ok(home.includes('A Valentis Solutions assina o Sistema Anive'));
  assert.ok(vitrine.includes('Um produto Valentis Solutions'));
  assert.equal((home.match(/porta-prioritaria/g) || []).length, 3);
  assert.equal((vitrine.match(/anive-faixa-prioritaria/g) || []).length, 3);
});

test('sem tela de interface pública nem asset novo na vitrine', () => {
  for (const proibido of ['resultado-desk', 'resultado-cel', 'anille-tela', 'Benefício sem entregar']) {
    assert.ok(!vitrine.includes(proibido), proibido);
    assert.ok(!bloco.includes(proibido), proibido);
  }
  assert.ok(vitrine.includes('aria-label="Ilustração abstrata do Sistema Anive, sem exibição da interface"'));
});

test('paleta contida, foco visível, toque mínimo e movimento reduzido', () => {
  assert.ok(bloco.includes('--noite: #061029'));
  assert.ok(bloco.includes('.anive-box-faixa:focus-visible'));
  assert.ok(bloco.includes('.home-page .front-card:focus-visible'));
  assert.ok(bloco.includes('min-height: 56px'));
  assert.ok(bloco.includes('@media (prefers-reduced-motion: reduce)'));
  assert.ok(bloco.includes('@media (hover: hover)'));
  assert.ok(bloco.includes('@media (max-width: 640px)'));
});
