# Segurança do site oficial — honeytoken de rota

Protocolo das três superfícies do Anive (painel, portal e este site):
defesas, alertas e honeytokens (isca falsa que alerta ao ser acessada).
Canal de alerta: e-mail + painel, sem WhatsApp. O checklist de 20 brechas
de vibe coding entra como auditoria recorrente deste protocolo, item a
item nas três superfícies, com veredito e evidência.

## O que existe aqui

- `source/functions/[[path]].js` — Pages Function com as rotas-armadilha
  (`/.env`, `/.git/config`, `/wp-login.php`, `/wp-admin`, `/backup.zip`,
  `/backup.sql`, `/phpinfo.php`, `/.aws/credentials` e similares).
  Responde 404 inocente, sem dado real e sem credencial falsa. Fora de
  sitemap e robots: nada convida para elas.
- `source/client/public/_routes.json` — limita a invocação da função às
  rotas-armadilha; o resto do site não passa por ela.
- `security.txt` em `/.well-known/security.txt` (e `/security.txt` como
  reserva enquanto o GitHub Pages publicar) e nos cartões.

## Estado: desligado, e por quê

1. **Publicação atual é GitHub Pages** (estático, sem função de servidor):
   a isca não roda e o `_headers` não é servido — quem entrega os
   cabeçalhos de segurança é o Cloudflare Pages, na migração decidida em
   novembro e ainda pendente. Hoje o que protege no ar é a CSP parcial em
   `<meta>` do `index.html`, o anti-moldura e o HTTPS do Pages.
2. **Contrato do painel ainda não fechado**: o endpoint que recebe o
   evento assinado é da frente do `vs-painel`.
3. **Segredo não cadastrado**: `HONEYTOKEN_HMAC_SECRET` só entra como
   variável de ambiente no Cloudflare, pelo dono. Nunca no repo nem no chat.

Sem os três, a função responde 404 e não faz nenhuma chamada externa.
Mesclado ≠ publicado ≠ alerta funcionando.

## Contrato do evento (mesmo nas três superfícies)

Variáveis de ambiente do Cloudflare Pages:

| Variável | Valor |
| --- | --- |
| `HONEYTOKEN_ENABLED` | ausente ou `"false"` = desligado; `"true"` liga |
| `HONEYTOKEN_ENDPOINT` | URL HTTPS do endpoint do painel |
| `HONEYTOKEN_HMAC_SECRET` | segredo de ambiente (só o dono cadastra) |
| `HONEYTOKEN_SURFACE` | opcional; padrão `"valentissolutions"` (cartões: `"cartoes"`) |

Ligado, cada sondagem gera 1 POST JSON via `waitUntil` (1 tentativa,
timeout curto, dedupe/cooldown em memória por rota+IP):

```json
{"version":1,"type":"honeytoken.route_probe","surface":"valentissolutions","route":"/.env","method":"GET","ts":"<ISO>","request_id":"<uuid>","ip":"<só servidor→servidor, evidência privada>","user_agent":"<truncado>","referer_host":"<só host ou null>","country":"<cf.country ou null>"}
```

Cabeçalhos: `Content-Type: application/json`,
`X-Anive-Event: honeytoken.route_probe`, `X-Anive-Timestamp: <unix>` e
`X-Anive-Signature: sha256=<hex HMAC-SHA256(segredo, timestamp + "." + corpo)>`.

Sem canary token de terceiro, sem hack-back, sem publicar identidade a
partir de IP: a evidência é privada, para bloqueio e denúncia.

## Ponto de ligação (quando a migração acontecer)

1. Confirmar no Cloudflare Pages que a **raiz do projeto é `source/`**
   (build em `source/`, saída `dist/public`): é aí que `functions/` é
   descoberto. Se a raiz estiver na raiz do repositório, mover
   `source/functions/` para `functions/` na raiz antes de ligar.
2. Cadastrar as variáveis acima no projeto (produção), com o segredo
   combinado com o painel.
3. Só então `HONEYTOKEN_ENABLED=true` e sondar uma rota-isca para ver o
   alerta chegar no painel/e-mail. Antes disso, nada de beacon no cliente
   como substituto: seria forjável.

## Cartões (`c.sovalentis.com`)

Projeto Cloudflare separado, já no ar com `_headers` próprio. Cabe a
mesma função, mas o lugar certo depende da raiz configurada naquele
projeto (se for `source/cartoes/publico`, a função iria em
`publico/functions/` + `_routes.json` na saída; o `gerar.py` só escreve
`publico/<slug>/`, não sobrescreveria). Como a raiz não foi confirmada,
neste passo os cartões ganham só o `security.txt`; a função entra quando
o dono confirmar a configuração do projeto e o contrato do painel
fechar, com `HONEYTOKEN_SURFACE=cartoes`.

## Testes

```bash
cd source
node --test tests/honeytoken.test.mjs tests/seguranca-site.test.mjs tests/headers.test.mjs
```
