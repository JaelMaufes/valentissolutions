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
2. **Mapa com um caminho só**: a isca da superfície `site` já foi criada
   no painel (Plataforma > Segurança, rótulo “Site oficial — link
   interno”) e `MAPA_ISCAS` mapeia só `/.env` para o `isca_id`
   `46a0e25e-bb27-41a6-a66b-22f8c14e886a` (UUID não é segredo; o token da isca não vem para o site).
   Nenhum outro caminho usa esse UUID e nenhum link público convida para
   ele. O mapa sozinho não liga nada.
3. **Segredo não cadastrado**: `HONEYTOKEN_HMAC_SITE` só entra como
   variável de ambiente no Cloudflare Pages (e como secret homônimo no
   Supabase, mesmo valor), pelo dono. Nunca no repo nem no chat.

Enquanto faltar a migração ou o segredo/`SUPABASE_URL`, a função responde
404 e não faz nenhuma chamada externa (falha fechada), inclusive em
`/.env`. Mesclado ≠ publicado ≠ alerta funcionando.

## Contrato do evento (canônico v1, 26/12/2026; este site é a superfície `site`)

O receptor é a Edge Function do `vs-painel`. O token da isca **não** vem
para o site; quem autentica o evento é a assinatura HMAC. Variáveis de
ambiente do Cloudflare Pages:

| Variável | Valor |
| --- | --- |
| `SUPABASE_URL` | origem HTTPS do projeto Supabase (sem caminho/query; não é segredo) |
| `HONEYTOKEN_HMAC_SITE` | segredo da superfície `site` (só o dono cadastra; mesmo valor do secret homônimo no Supabase) |

Ligado (segredo + `SUPABASE_URL` válida + `isca_id` no mapa para o
caminho sondado), cada sondagem gera 1 POST via `waitUntil` (1 tentativa,
timeout curto, sem cooldown — sequência de sondagens é sinal, quem limita
e deduplica é o receptor) para
`POST {SUPABASE_URL}/functions/v1/honeytoken/evento`, com cabeçalhos:

- `content-type: application/json`
- `x-anive-timestamp`: segundos Unix do envio
- `x-anive-nonce`: 16–64 caracteres `[A-Za-z0-9_-]`, único por envio
- `x-anive-kid`: `atual`
- `x-anive-signature`: HMAC-SHA256 em hex minúsculo de
  `"{timestamp}.{nonce}.{corpo bruto}"` com `HONEYTOKEN_HMAC_SITE`

Corpo JSON fechado (campo extra = evento recusado em silêncio pelo
receptor):

```json
{"versao":1,"evento_id":"<uuid gerado pela função>","superficie":"site","isca_id":"<uuid do mapa>","caminho":"/.env","metodo":"GET","ip":"<só cf-connecting-ip>","user_agent":"<até 300 caracteres>","pais":"BR","asn":"AS12345"}
```

Regras: `caminho` sem query string, até 200 caracteres, começa com `/`
(sondagem sob `/wp-admin/` usa a isca de `/wp-admin` e mantém o caminho
sondado); `metodo` só `GET`, `HEAD` ou `POST`; `ip`/`pais`/`asn` só se a
borda Cloudflare já trouxer (`cf-connecting-ip`, `cf-ipcountry`, ASN do
`request.cf`) — nunca `x-forwarded-for` e nunca consulta a terceiro para
enriquecer. Nenhum cookie, nenhum corpo do visitante, nenhum dado de
cliente. A resposta ao visitante é **sempre o mesmo 404 inocente**, com a
isca ligada ou desligada, o evento aceito ou não.

As variáveis do formato antigo (`HONEYTOKEN_ENABLED`,
`HONEYTOKEN_ENDPOINT`, `HONEYTOKEN_HMAC_SECRET`, `HONEYTOKEN_SURFACE`)
não existem mais e não ligam nada.

Sem canary token de terceiro, sem hack-back, sem publicar identidade a
partir de IP: a evidência é privada, para bloqueio e denúncia.

## Ponto de ligação (só depois da migração para o Cloudflare Pages)

1. Confirmar no Cloudflare Pages que a **raiz do projeto é `source/`**
   (build em `source/`, saída `dist/public`): é aí que `functions/` é
   descoberto. Se a raiz estiver na raiz do repositório, mover
   `source/functions/` para `functions/` na raiz antes de ligar.
2. O dono gera um segredo aleatório longo e cadastra o mesmo valor como
   secret `HONEYTOKEN_HMAC_SITE` no Supabase e como variável de ambiente
   `HONEYTOKEN_HMAC_SITE` no projeto Pages (produção), junto de
   `SUPABASE_URL`.
3. A isca da superfície `site` já existe no painel e já está mapeada em
   `/.env` (item 2 acima) — não criar outra para este caminho. Depois do
   deploy no Cloudflare Pages com as variáveis do passo 2, tocar `/.env`
   uma vez de forma controlada: esperado 404 no navegador e o evento
   correspondente no painel/e-mail conforme a severidade da isca.
4. Só então avaliar outros caminhos-sonda onde usuário legítimo não
   chega, um `isca_id` novo por colocação — nunca reaproveitar o UUID de
   `/.env` em outro caminho. Antes disso, nada de beacon no cliente como
   substituto: seria forjável.

Rotação do segredo: cadastrar o novo como `HONEYTOKEN_HMAC_SITE_ANTERIOR`
no Supabase só durante a troca (o receptor aceita atual e anterior),
trocar no Pages, conferir um toque controlado e remover o anterior.

## Cartões (`c.sovalentis.com`)

Projeto Cloudflare separado, já no ar com `_headers` próprio, e por ora só
com o `security.txt`. A superfície do contrato é fixa (`site`) e o mapa é
deste projeto: ligar isca nos cartões exige decisão do dono sobre mapa e
colocação próprios naquele projeto (a raiz configurada lá não foi
confirmada) — não reaproveitar o segredo nem o mapa do apex sem essa
decisão.

## Testes

```bash
cd source
node --test tests/honeytoken.test.mjs tests/seguranca-site.test.mjs tests/headers.test.mjs
```

Os testes da isca incluem vetor fixo de assinatura (segredo, `isca_id`,
`evento_id` e nonce fictícios), a trava do mapa real (só `/.env` com o
UUID acima emite, com variáveis fictícias; os demais caminhos não
emitem), falha fechada sem segredo/`SUPABASE_URL` e o 404 inocente
idêntico ligado ou desligado.
