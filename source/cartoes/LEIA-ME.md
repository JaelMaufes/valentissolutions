# Aproxima — páginas dos clientes

Cada arquivo `<slug>.json` desta pasta vira uma página em `c.sovalentis.com/<slug>` (o endereço gravado no adesivo).
A pasta `publico/` é publicada como está pelo Cloudflare Pages (projeto do c.sovalentis.com), a cada push na `main`.

1. Copie `valentis-solutions.json` para `<slug-do-cliente>.json` e troque os dados.
   - `logo` (marca horizontal) ou `foto` (pessoa): arquivo em `publico/img/` e caminho `/img/<arquivo>`.
     Imagens do kit da Valentis Solutions usam `/assets/...` (vêm do sovalentis.com).
   - Contato: `whatsapp` (só números, com 55), `telefone`, `email`, `site`, `instagram`, `endereco`, `avaliacao_google` (todos opcionais, menos o nome).
   - `itens`: serviços com `titulo`, `texto`, `link` e, se quiser, `botao`.
   - Deixe `rodape_aproxima` ausente (ou `true`) nos clientes: o rodapé leva para a página de venda do Aproxima.
   - Slugs reservados: img, editar, assets, admin, api.
2. Na pasta `source/`, rode `python3 scripts/cartoes/gerar.py <slug>`.
3. Grave no adesivo (app NFC Tools > Gravar > URL) o link que o script mostrar: `https://c.sovalentis.com/<slug>`.
4. Envie no PR: o JSON e a pasta `publico/<slug>/` gerada.

## Placa de entrada A4 (NFC + QR code)

Produto do Aproxima para recepção, portaria e balcão: placa A4 com a logomarca do cliente, etiqueta NFC e QR code que abrem a mesma página do cartão. Vendida sempre junto com a página (serviço), nunca avulsa. Preços e prazo: guia `assuntos/27-aproxima.md` do projeto.

1. Crie a página do cliente como acima (`<slug>.json` e `gerar.py <slug>`). A placa usa o mesmo link: `https://c.sovalentis.com/<slug>`.
2. A arte tem fundo BRANCO. Se o logo do cartão for de fundo escuro (letras brancas), informe a versão para fundo claro em `"placa": { "logo": { "src": "...", "largura": ..., "altura": ..., "alt": "..." } }`. Opcionais em `placa`: `titulo`, `subtitulo` e `cor` (#RRGGBB).
3. Na pasta `source/`, rode `python3 scripts/cartoes/placa.py <slug> --pdf` (o `--pdf` precisa do playwright com Chromium). Sai em `cartoes/placas/` (fora do `publico/`: nunca vai para o ar):
   - `placa-<slug>.svg` e `.pdf`: arte final, A4, é o que vai para a gráfica;
   - `placa-<slug>-gabarito.svg`: mesma arte com as guias (corte, margem segura e posição da etiqueta), só para conferir.
4. Mande a prévia ao cliente e só produza depois da aprovação. Peça à gráfica: PVC expandido 3 mm (ou acrílico cristal 3 mm com fundo branco por baixo da impressão), impressão UV direta, 210 x 297 mm, corte reto, 1 unidade.
5. Cole a etiqueta NFC atrás da placa, no espelho do círculo (a 148 mm da borda esquerda vista de trás), e grave o link do cartão (NFC Tools > Gravar > URL). Em parede de metal, use etiqueta anti-metal. Teste com um iPhone e um Android antes de embalar.
6. Confira o QR com a câmera do celular. Envie no PR: o JSON e `cartoes/placas/placa-<slug>.svg`.
