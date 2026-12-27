// Testes da isca de rota: node --test tests/honeytoken.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { onRequest, ehRotaIsca, ROTAS_ISCA } from '../functions/[[path]].js';

const SEGREDO_TESTE = 'segredo-de-teste-nao-real';

function contexto(path, env = {}) {
  const esperas = [];
  return {
    esperas,
    context: {
      request: new Request(`https://sovalentis.com${path}`, {
        headers: { 'cf-connecting-ip': '203.0.113.10', 'user-agent': 'sonda-de-teste' },
      }),
      env,
      next: async () => new Response('site', { status: 200 }),
      waitUntil: (p) => esperas.push(p),
    },
  };
}

async function comFetchMock(fn) {
  const original = globalThis.fetch;
  const chamadas = [];
  globalThis.fetch = async (url, init) => {
    chamadas.push({ url: String(url), init });
    return new Response('{}', { status: 200 });
  };
  try {
    return await fn(chamadas);
  } finally {
    globalThis.fetch = original;
  }
}

test('rotas-isca reconhecidas e rota normal fora da isca', () => {
  for (const rota of ['/.env', '/.git/config', '/wp-login.php', '/wp-admin/', '/wp-admin/users.php', '/backup.zip', '/backup.sql', '/phpinfo.php', '/.aws/credentials', '/.ENV']) {
    assert.ok(ehRotaIsca(rota), rota);
  }
  for (const rota of ['/', '/aproxima', '/diagnostico', '/assets/app.js', '/.well-known/security.txt']) {
    assert.ok(!ehRotaIsca(rota), rota);
  }
});

test('_routes.json cobre exatamente as rotas da função', () => {
  const routes = JSON.parse(readFileSync(new URL('../client/public/_routes.json', import.meta.url), 'utf8'));
  const incluidas = routes.include.map((r) => r.toLowerCase()).sort();
  const esperadas = [...ROTAS_ISCA, '/wp-admin/*'].sort();
  assert.deepEqual(incluidas, esperadas);
});

test('desligada: 404 na isca e zero chamada externa', async () => {
  await comFetchMock(async (chamadas) => {
    const { context, esperas } = contexto('/.env', {});
    const resposta = await onRequest(context);
    await Promise.all(esperas);
    assert.equal(resposta.status, 404);
    assert.equal(chamadas.length, 0);
  });
});

test('ligada sem endpoint ou sem segredo: 404 e zero chamada externa', async () => {
  await comFetchMock(async (chamadas) => {
    for (const env of [
      { HONEYTOKEN_ENABLED: 'true', HONEYTOKEN_HMAC_SECRET: SEGREDO_TESTE },
      { HONEYTOKEN_ENABLED: 'true', HONEYTOKEN_ENDPOINT: 'https://painel.exemplo/eventos' },
      { HONEYTOKEN_ENABLED: 'false', HONEYTOKEN_ENDPOINT: 'https://painel.exemplo/eventos', HONEYTOKEN_HMAC_SECRET: SEGREDO_TESTE },
    ]) {
      const { context, esperas } = contexto('/wp-login.php', env);
      const resposta = await onRequest(context);
      await Promise.all(esperas);
      assert.equal(resposta.status, 404);
    }
    assert.equal(chamadas.length, 0);
  });
});

test('ligada: evento assinado válido, sem vazar o segredo, com dedupe', async () => {
  await comFetchMock(async (chamadas) => {
    const env = {
      HONEYTOKEN_ENABLED: 'true',
      HONEYTOKEN_ENDPOINT: 'https://painel.exemplo/eventos',
      HONEYTOKEN_HMAC_SECRET: SEGREDO_TESTE,
    };
    const primeira = contexto('/backup.sql', env);
    const resposta = await onRequest(primeira.context);
    await Promise.all(primeira.esperas);
    assert.equal(resposta.status, 404);
    assert.equal(chamadas.length, 1);

    const { init } = chamadas[0];
    const corpo = JSON.parse(init.body);
    assert.equal(corpo.version, 1);
    assert.equal(corpo.type, 'honeytoken.route_probe');
    assert.equal(corpo.surface, 'valentissolutions');
    assert.equal(corpo.route, '/backup.sql');
    assert.equal(corpo.method, 'GET');
    assert.ok(corpo.request_id);
    assert.ok(!init.body.includes(SEGREDO_TESTE));

    const timestamp = init.headers['X-Anive-Timestamp'];
    const esperada = createHmac('sha256', SEGREDO_TESTE).update(`${timestamp}.${init.body}`).digest('hex');
    assert.equal(init.headers['X-Anive-Signature'], `sha256=${esperada}`);
    assert.equal(init.headers['X-Anive-Event'], 'honeytoken.route_probe');

    // Mesma rota+IP dentro do cooldown: nenhum segundo evento.
    const segunda = contexto('/backup.sql', env);
    await onRequest(segunda.context);
    await Promise.all(segunda.esperas);
    assert.equal(chamadas.length, 1);
  });
});

test('rota normal passa direto para o site', async () => {
  const { context } = contexto('/aproxima', { HONEYTOKEN_ENABLED: 'true' });
  const resposta = await onRequest(context);
  assert.equal(resposta.status, 200);
});
