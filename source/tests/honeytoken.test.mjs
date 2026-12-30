// Testes da isca de rota (contrato evento assinado v1, superfície "site"):
// node --test tests/honeytoken.test.mjs
// Segredo, isca_id, evento_id e nonce abaixo são fictícios, só de teste.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { onRequest, ehRotaIsca, ROTAS_ISCA, MAPA_ISCAS, assinarEvento } from '../functions/[[path]].js';

const SEGREDO_TESTE = 'segredo-ficticio-de-teste-honeytoken-site';
const ISCA_TESTE = 'aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee';
const EVENTO_TESTE = '11111111-2222-4333-8444-555555555555';
const NONCE_TESTE = '0123456789abcdef0123456789abcdef';
const AGORA_TESTE_MS = 1767225600_000; // timestamp fixo: 1767225600
const MAPA_TESTE = { '/.env': ISCA_TESTE, '/wp-admin': ISCA_TESTE, '/backup.sql': ISCA_TESTE };
const ENV_LIGADO = {
  SUPABASE_URL: 'https://exemplo.supabase.co',
  HONEYTOKEN_HMAC_SITE: SEGREDO_TESTE,
};

function contexto(path, env = {}, { method = 'GET', headers = {}, cf } = {}) {
  const esperas = [];
  const request = new Request(`https://sovalentis.com${path}`, {
    method,
    headers: { 'cf-connecting-ip': '203.0.113.10', 'user-agent': 'sonda-de-teste', ...headers },
  });
  if (cf) Object.defineProperty(request, 'cf', { value: cf });
  return {
    esperas,
    context: {
      request,
      env,
      next: async () => new Response('site', { status: 200 }),
      waitUntil: (p) => esperas.push(p),
    },
  };
}

function fetchMock(chamadas, { falhar = false } = {}) {
  return async (url, init) => {
    chamadas.push({ url: String(url), init });
    if (falhar) throw new Error('rede fora (teste)');
    return new Response('Not Found', { status: 404 });
  };
}

async function sondar(path, env, opcoes = {}, reqOpcoes = {}) {
  const chamadas = [];
  const { context, esperas } = contexto(path, env, reqOpcoes);
  const resposta = await onRequest(context, { fetchImpl: fetchMock(chamadas), ...opcoes });
  await Promise.all(esperas);
  return { resposta, chamadas };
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

const ISCA_SITE = '46a0e25e-bb27-41a6-a66b-22f8c14e886a';

test('mapa real: só /.env com o UUID exato da isca do site, congelado', () => {
  assert.deepEqual(MAPA_ISCAS, { '/.env': ISCA_SITE });
  assert.ok(Object.isFrozen(MAPA_ISCAS));
});

test('mapa real com envs fictícias: emite só em /.env, demais caminhos sem emissão', async () => {
  const ligado = await sondar('/.env', ENV_LIGADO);
  assert.equal(ligado.resposta.status, 404);
  assert.equal(ligado.chamadas.length, 1);
  const corpo = JSON.parse(ligado.chamadas[0].init.body);
  assert.equal(corpo.isca_id, ISCA_SITE);
  assert.equal(corpo.caminho, '/.env');
  assert.equal(corpo.superficie, 'site');

  for (const rota of [...ROTAS_ISCA.filter((r) => r !== '/.env'), '/wp-admin/users.php']) {
    const { resposta, chamadas } = await sondar(rota, ENV_LIGADO);
    assert.equal(resposta.status, 404, rota);
    assert.equal(chamadas.length, 0, rota);
  }
});

test('mapa real sem envs: falha fechada em /.env, 404 e zero chamada', async () => {
  for (const env of [{}, { SUPABASE_URL: ENV_LIGADO.SUPABASE_URL }, { HONEYTOKEN_HMAC_SITE: SEGREDO_TESTE }]) {
    const { resposta, chamadas } = await sondar('/.env', env);
    assert.equal(resposta.status, 404);
    assert.equal(chamadas.length, 0, JSON.stringify(Object.keys(env)));
  }
});

test('falha fechada: sem segredo, sem SUPABASE_URL válida ou sem isca no mapa', async () => {
  const casos = [
    [{ SUPABASE_URL: ENV_LIGADO.SUPABASE_URL }, { mapa: MAPA_TESTE }],
    [{ HONEYTOKEN_HMAC_SITE: '   ', SUPABASE_URL: ENV_LIGADO.SUPABASE_URL }, { mapa: MAPA_TESTE }],
    [{ HONEYTOKEN_HMAC_SITE: SEGREDO_TESTE }, { mapa: MAPA_TESTE }],
    [{ ...ENV_LIGADO, SUPABASE_URL: 'http://exemplo.supabase.co' }, { mapa: MAPA_TESTE }],
    [{ ...ENV_LIGADO, SUPABASE_URL: 'https://exemplo.supabase.co/functions/v1' }, { mapa: MAPA_TESTE }],
    [{ ...ENV_LIGADO, SUPABASE_URL: 'não-é-url' }, { mapa: MAPA_TESTE }],
    [ENV_LIGADO, { mapa: {} }],
    [ENV_LIGADO, { mapa: { '/.env': 'não-é-uuid' } }],
    // Variáveis do formato antigo não ligam nada:
    [{ HONEYTOKEN_ENABLED: 'true', HONEYTOKEN_ENDPOINT: 'https://painel.exemplo/eventos', HONEYTOKEN_HMAC_SECRET: SEGREDO_TESTE }, { mapa: MAPA_TESTE }],
  ];
  for (const [env, opcoes] of casos) {
    const { resposta, chamadas } = await sondar('/.env', env, opcoes);
    assert.equal(resposta.status, 404);
    assert.equal(chamadas.length, 0, JSON.stringify(env));
  }
  // Caminho-sonda sem isca no mapa também não emite:
  const semIsca = await sondar('/wp-login.php', ENV_LIGADO, { mapa: MAPA_TESTE });
  assert.equal(semIsca.resposta.status, 404);
  assert.equal(semIsca.chamadas.length, 0);
});

test('vetor fixo: corpo fechado, cabeçalhos e assinatura do contrato', async () => {
  const { resposta, chamadas } = await sondar(
    '/.env?token=nao-pode-vazar',
    ENV_LIGADO,
    { mapa: MAPA_TESTE, eventoId: EVENTO_TESTE, nonce: NONCE_TESTE, agoraMs: AGORA_TESTE_MS },
    { headers: { 'cf-ipcountry': 'BR' }, cf: { asn: 12345, country: 'BR' } },
  );
  assert.equal(resposta.status, 404);
  assert.equal(await resposta.text(), 'Not Found');
  assert.equal(chamadas.length, 1);

  const { url, init } = chamadas[0];
  assert.equal(url, 'https://exemplo.supabase.co/functions/v1/honeytoken/evento');
  assert.equal(init.method, 'POST');
  const corpoEsperado =
    '{"versao":1,"evento_id":"11111111-2222-4333-8444-555555555555","superficie":"site",' +
    '"isca_id":"aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee","caminho":"/.env","metodo":"GET",' +
    '"ip":"203.0.113.10","user_agent":"sonda-de-teste","pais":"BR","asn":"AS12345"}';
  assert.equal(init.body, corpoEsperado);
  assert.ok(!init.body.includes('nao-pode-vazar'));
  assert.ok(!init.body.includes(SEGREDO_TESTE));

  assert.equal(init.headers['content-type'], 'application/json');
  assert.equal(init.headers['x-anive-timestamp'], '1767225600');
  assert.equal(init.headers['x-anive-nonce'], NONCE_TESTE);
  assert.equal(init.headers['x-anive-kid'], 'atual');
  // HMAC-SHA256 hex de "{timestamp}.{nonce}.{corpo bruto}" com o segredo fictício:
  assert.equal(
    init.headers['x-anive-signature'],
    '6896b67e67e21f4e00924be8e247b8edef91ae63bd3e8c0dfbc55d3f9f8ceb60',
  );
  assert.equal(
    await assinarEvento(SEGREDO_TESTE, '1767225600', NONCE_TESTE, corpoEsperado),
    '6896b67e67e21f4e00924be8e247b8edef91ae63bd3e8c0dfbc55d3f9f8ceb60',
  );
});

test('sem dados de borda: ip/pais/asn omitidos, x-forwarded-for ignorado, UA truncado em 300', async () => {
  const chamadas = [];
  const { context, esperas } = contexto('/backup.sql', ENV_LIGADO, {
    headers: {
      'cf-connecting-ip': '',
      'x-forwarded-for': '198.51.100.99',
      'user-agent': 'x'.repeat(400),
    },
  });
  const resposta = await onRequest(context, { mapa: MAPA_TESTE, fetchImpl: fetchMock(chamadas) });
  await Promise.all(esperas);
  assert.equal(resposta.status, 404);
  assert.equal(chamadas.length, 1);
  const corpo = JSON.parse(chamadas[0].init.body);
  assert.deepEqual(Object.keys(corpo), ['versao', 'evento_id', 'superficie', 'isca_id', 'caminho', 'metodo', 'user_agent']);
  assert.equal(corpo.user_agent.length, 300);
  assert.ok(!chamadas[0].init.body.includes('198.51.100.99'));
  // nonce gerado: 16-64 de [A-Za-z0-9_-]; evento_id uuid:
  assert.match(chamadas[0].init.headers['x-anive-nonce'], /^[A-Za-z0-9_-]{16,64}$/);
  assert.match(corpo.evento_id, /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/);
});

test('/wp-admin/* usa a isca de /wp-admin e mantém o caminho sondado', async () => {
  const { resposta, chamadas } = await sondar('/wp-admin/users.php?x=1', ENV_LIGADO, { mapa: MAPA_TESTE });
  assert.equal(resposta.status, 404);
  assert.equal(chamadas.length, 1);
  const corpo = JSON.parse(chamadas[0].init.body);
  assert.equal(corpo.isca_id, ISCA_TESTE);
  assert.equal(corpo.caminho, '/wp-admin/users.php');
});

test('método fora de GET/HEAD/POST: 404 e zero chamada', async () => {
  for (const method of ['PUT', 'DELETE', 'OPTIONS']) {
    const { resposta, chamadas } = await sondar('/.env', ENV_LIGADO, { mapa: MAPA_TESTE }, { method });
    assert.equal(resposta.status, 404);
    assert.equal(chamadas.length, 0, method);
  }
});

test('sondagens repetidas emitem de novo (sem cooldown escondendo sequência)', async () => {
  const chamadas = [];
  for (let i = 0; i < 2; i++) {
    const { context, esperas } = contexto('/.env', ENV_LIGADO);
    const resposta = await onRequest(context, { mapa: MAPA_TESTE, fetchImpl: fetchMock(chamadas) });
    await Promise.all(esperas);
    assert.equal(resposta.status, 404);
  }
  assert.equal(chamadas.length, 2);
  const [a, b] = chamadas.map((c) => JSON.parse(c.init.body).evento_id);
  assert.notEqual(a, b);
});

test('falha de rede no envio não muda o 404 inocente', async () => {
  const chamadas = [];
  const { context, esperas } = contexto('/.env', ENV_LIGADO);
  const resposta = await onRequest(context, { mapa: MAPA_TESTE, fetchImpl: fetchMock(chamadas, { falhar: true }) });
  await Promise.all(esperas);
  assert.equal(resposta.status, 404);
  assert.equal(await resposta.text(), 'Not Found');
  assert.equal(chamadas.length, 1);
});

test('rota normal passa direto para o site', async () => {
  const { resposta, chamadas } = await sondar('/aproxima', ENV_LIGADO, { mapa: MAPA_TESTE });
  assert.equal(resposta.status, 200);
  assert.equal(chamadas.length, 0);
});
