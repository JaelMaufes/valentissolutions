#!/usr/bin/env python3
"""Gera a arte da Placa de entrada A4 do Aproxima (NFC + QR code) a partir de source/cartoes/<slug>.json.

Saída em source/cartoes/placas/ (pasta fora do `publico/`: a arte nunca vai para o ar):
  placa-<slug>.svg            arte final, A4 (210 x 297 mm), sem guias: é o arquivo que vai para a gráfica
  placa-<slug>-gabarito.svg   a mesma arte com as guias (corte, margem segura e posição da etiqueta NFC), só para conferir
  placa-<slug>.pdf            PDF da arte final (só com --pdf; precisa do playwright com Chromium)

Uso (na pasta source/):  python3 scripts/cartoes/placa.py <slug>
                         python3 scripts/cartoes/placa.py <slug> --pdf
Requer o Python 3 e o reportlab (o mesmo do gerar.py, que faz o QR code).

O QR code e o texto do endereço apontam para o MESMO link gravado na etiqueta NFC: https://c.sovalentis.com/<slug>.
Campos opcionais no JSON do cliente, dentro de "placa": {"titulo": "...", "subtitulo": "...", "cor": "#315EFA", "logo": {...}}.
A arte tem fundo BRANCO: se o logo do cartão for de fundo escuro (letras brancas), informe em "placa.logo" a versão para fundo claro.
"""
from __future__ import annotations

import base64
import html
import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from gerar import CARTOES, ORIGEM, RAIZ, qr_svg  # noqa: E402

SAIDA = ORIGEM / "placas"
PUBLICO_SITE = RAIZ / "client" / "public"
COR_PADRAO = "#315EFA"
TINTA = "#120C33"
SUAVE = "#4b5170"
MIMES = {".svg": "image/svg+xml", ".png": "image/png", ".webp": "image/webp", ".jpg": "image/jpeg", ".jpeg": "image/jpeg"}

e = lambda s: html.escape(str(s or ""), quote=True)  # noqa: E731

# Posição do círculo NFC visto de FRENTE (mm). A etiqueta vai atrás da placa, no espelho horizontal (210 - x).
NFC_X, NFC_Y, NFC_R = 62.0, 194.0, 36.0
QR_X, QR_Y, QR_L = 111.0, 156.0, 76.0
LOGO_X, LOGO_Y, LOGO_L, LOGO_A = 45.0, 26.0, 120.0, 60.0


def arquivo_da_imagem(src: str) -> Path:
    """Imagens do kit (/assets/...) estão no site; as do cliente (/img/...) em cartoes/publico/img."""
    base = PUBLICO_SITE if str(src).startswith("/assets/") else ORIGEM / "publico"
    caminho = base / str(src).lstrip("/")
    if not caminho.is_file():
        raise SystemExit(f"Logo não encontrado: {caminho}")
    return caminho


def logo_svg(d: dict) -> str:
    logo = (d.get("placa") or {}).get("logo") or d.get("logo")  # a placa é de fundo branco: "placa.logo" troca o logo do cartão se ele for de fundo escuro
    if not logo:  # sem logo: o nome da empresa, grande
        return (f'<text x="{LOGO_X + LOGO_L / 2}" y="{LOGO_Y + LOGO_A / 2 + 5}" text-anchor="middle" font-size="14" '
                f'font-weight="800" fill="{TINTA}">{e(d.get("titulo") or d["slug"])}</text>')
    arq = arquivo_da_imagem(logo["src"])
    mime = MIMES.get(arq.suffix.lower())
    if not mime:
        raise SystemExit(f"Formato de logo não suportado: {arq.suffix}")
    larg, alt = float(logo.get("largura") or 3), float(logo.get("altura") or 1)
    # Cabe na área reservada sem deformar e centrado.
    escala = min(LOGO_L / larg, LOGO_A / alt)
    w, h = larg * escala, alt * escala
    x, y = LOGO_X + (LOGO_L - w) / 2, LOGO_Y + (LOGO_A - h) / 2
    dados = base64.b64encode(arq.read_bytes()).decode()
    return (f'<image x="{x:.2f}" y="{y:.2f}" width="{w:.2f}" height="{h:.2f}" preserveAspectRatio="xMidYMid meet" '
            f'href="data:{mime};base64,{dados}"><title>{e(logo.get("alt") or d.get("titulo"))}</title></image>')


def qr_modulos(url: str) -> tuple[int, str]:
    """Reaproveita o QR do gerar.py (mesmo código da página) e devolve (lado em módulos, caminho)."""
    s = qr_svg(url)
    lado = int(re.search(r'viewBox="0 0 (\d+) \d+"', s).group(1))  # type: ignore[union-attr]
    caminho = re.search(r'<path fill="[^"]+" d="([^"]+)"', s).group(1)  # type: ignore[union-attr]
    return lado, caminho


def ondas_nfc(cor: str) -> str:
    """Ícone de aproximação: ponto e três arcos, no centro do círculo."""
    import math
    ox = NFC_X - 9
    partes = [f'<circle cx="{ox}" cy="{NFC_Y}" r="2.4" fill="{cor}"/>']
    for r in (9, 16, 23):
        t = math.radians(48)
        x1, y1 = ox + r * math.cos(-t), NFC_Y + r * math.sin(-t)
        x2, y2 = ox + r * math.cos(t), NFC_Y + r * math.sin(t)
        partes.append(f'<path d="M{x1:.2f} {y1:.2f} A{r} {r} 0 0 1 {x2:.2f} {y2:.2f}" fill="none" stroke="{cor}" '
                      f'stroke-width="2.6" stroke-linecap="round"/>')
    return "".join(partes)


def guias(url: str) -> str:
    return (
        '<g id="guias-nao-imprimir" font-size="2.6" fill="#9aa0b4" font-family="Arial, sans-serif">'
        '<rect x=".2" y=".2" width="209.6" height="296.6" fill="none" stroke="#e5004d" stroke-width=".35" stroke-dasharray="2 1"/>'
        '<rect x="8" y="8" width="194" height="281" fill="none" stroke="#12a150" stroke-width=".3" stroke-dasharray="2 1"/>'
        f'<circle cx="{NFC_X}" cy="{NFC_Y}" r="13.5" fill="none" stroke="#e5004d" stroke-width=".4" stroke-dasharray="1.2 .8"/>'
        f'<text x="{NFC_X}" y="{NFC_Y + 24.5}" text-anchor="middle" style="fill:#e5004d">etiqueta NFC de 25 a 30 mm</text>'
        f'<text x="{NFC_X}" y="{NFC_Y + 28}" text-anchor="middle" style="fill:#e5004d">colada atrás, no espelho (x = {210 - NFC_X:.0f} mm)</text>'
        '<text x="12" y="292" style="fill:#e5004d">vermelho: corte A4 210 x 297 mm (sem sangria: nada encosta na borda)</text>'
        '<text x="12" y="295.4" style="fill:#12a150">verde: área segura de 8 mm. Gabarito: não enviar este arquivo à gráfica.</text>'
        '</g>')


def montar(d: dict, com_guias: bool) -> str:
    slug = d["slug"]
    url = f"{CARTOES}/{slug}"
    p = d.get("placa") or {}
    cor = p.get("cor") or COR_PADRAO
    if not re.fullmatch(r"#[0-9A-Fa-f]{6}", cor):
        raise SystemExit(f"placa.cor inválida: {cor} (use #RRGGBB)")
    titulo = p.get("titulo") or "Fale com a gente"
    subtitulo = p.get("subtitulo") or "Contato, WhatsApp e localização em um toque"
    lado, caminho = qr_modulos(url)
    k = QR_L / lado  # mm por módulo (o QR já traz a borda branca de 4 módulos)
    rodape = d.get("rodape_aproxima", True)

    o = []
    a = o.append
    a('<svg xmlns="http://www.w3.org/2000/svg" width="210mm" height="297mm" viewBox="0 0 210 297" '
      'font-family="Outfit, Hanken Grotesk, Arial, Helvetica, sans-serif">')
    a(f'<title>Placa de entrada A4 do Aproxima: {e(d.get("titulo") or slug)}</title>')
    a('<rect width="210" height="297" fill="#fff"/>')
    a(f'<rect x="12" y="12" width="186" height="3" rx="1.5" fill="{cor}"/>')
    a(logo_svg(d))
    a(f'<text x="105" y="108" text-anchor="middle" font-size="12.5" font-weight="700" fill="{TINTA}" letter-spacing="-.3">{e(titulo)}</text>')
    a(f'<text x="105" y="119" text-anchor="middle" font-size="5.2" fill="{SUAVE}">{e(subtitulo)}</text>')
    a(f'<rect x="95" y="125" width="20" height="1.4" rx=".7" fill="{cor}"/>')
    # NFC
    a(f'<circle cx="{NFC_X}" cy="{NFC_Y}" r="{NFC_R}" fill="#EAF0FF" stroke="{cor}" stroke-width="1.2"/>')
    a(f'<circle cx="{NFC_X}" cy="{NFC_Y}" r="29" fill="none" stroke="{cor}" stroke-width=".4" stroke-dasharray="1 1.2"/>')
    a(ondas_nfc(cor))
    # QR
    a(f'<rect x="{QR_X}" y="{QR_Y}" width="{QR_L}" height="{QR_L}" rx="3" fill="#fff" stroke="{TINTA}" stroke-width=".5"/>')
    a(f'<g transform="translate({QR_X} {QR_Y}) scale({k:.5f})"><path fill="{TINTA}" d="{caminho}"/></g>')
    # Rótulos
    a(f'<text x="{NFC_X}" y="250" text-anchor="middle" font-size="5.4" font-weight="700" fill="{TINTA}">1 · Aproxime o celular</text>')
    a(f'<text x="{QR_X + QR_L / 2}" y="250" text-anchor="middle" font-size="5.4" font-weight="700" fill="{TINTA}">2 · Ou leia o QR Code</text>')
    a(f'<text x="{NFC_X}" y="256.5" text-anchor="middle" font-size="3.4" fill="{SUAVE}">Encoste no círculo, sem abrir aplicativo</text>')
    a(f'<text x="{QR_X + QR_L / 2}" y="256.5" text-anchor="middle" font-size="3.4" fill="{SUAVE}">Aponte a câmera do celular</text>')
    a(f'<text x="105" y="268" text-anchor="middle" font-size="5" fill="{TINTA}">{e(url.replace("https://", ""))}</text>')
    if rodape:
        a('<line x1="26" y1="274" x2="184" y2="274" stroke="#d9dcea" stroke-width=".3"/>')
        a('<text x="105" y="282" text-anchor="middle" font-size="3.6" fill="#8a92ad" letter-spacing=".4">APROXIMA · VALENTIS SOLUTIONS</text>')
    if com_guias:
        a(guias(url))
    a('</svg>\n')
    return "\n".join(o)


def para_pdf(svg: Path, pdf: Path) -> None:
    try:
        from playwright.sync_api import sync_playwright
    except ImportError:
        raise SystemExit("--pdf precisa do playwright (pip install playwright && python -m playwright install chromium).")
    with sync_playwright() as pw:
        navegador = pw.chromium.launch()
        pagina = navegador.new_page()
        pagina.goto(svg.resolve().as_uri())
        pagina.pdf(path=str(pdf), width="210mm", height="297mm", print_background=True,
                   margin={"top": "0", "right": "0", "bottom": "0", "left": "0"})
        navegador.close()


def main() -> None:
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    if len(args) != 1:
        raise SystemExit("Uso: python3 scripts/cartoes/placa.py <slug> [--pdf]")
    arquivo = ORIGEM / f"{args[0]}.json"
    if not arquivo.is_file():
        raise SystemExit(f"Cartão não encontrado: {arquivo}")
    d = json.loads(arquivo.read_text(encoding="utf-8"))
    if d.get("slug") != args[0]:
        raise SystemExit(f"{arquivo.name}: o campo slug precisa ser '{args[0]}'")
    SAIDA.mkdir(exist_ok=True)
    final = SAIDA / f"placa-{args[0]}.svg"
    final.write_text(montar(d, False), encoding="utf-8")
    (SAIDA / f"placa-{args[0]}-gabarito.svg").write_text(montar(d, True), encoding="utf-8")
    print(f"{final.relative_to(RAIZ)}  (arte para a gráfica) e o gabarito ao lado, para conferir.")
    if "--pdf" in sys.argv:
        pdf = SAIDA / f"placa-{args[0]}.pdf"
        para_pdf(final, pdf)
        print(f"{pdf.relative_to(RAIZ)}  (PDF da arte final)")
    print(f"Grave na etiqueta NFC: {CARTOES}/{args[0]}  (o QR code da placa aponta para o mesmo link)")


if __name__ == "__main__":
    main()
