/* Pré-renderização (scripts/prerender.mjs): gera o HTML de cada página no build, para o Google e para quem
   abre o site ler o conteúdo antes do JavaScript carregar. Não vai para o navegador. */
import { renderToString } from "react-dom/server";
import { Router } from "wouter";
import App from "./App";
import { ROTAS, NAO_ENCONTRADA, dadosDa, type Rota } from "./lib/seo";
import { faq as faqAproxima } from "./pages/Aproxima";
import { faq as faqTrafego } from "./pages/TrafegoPago";

const FAQ: Record<string, { q: string; a: string }[]> = { "/aproxima": faqAproxima, "/trafego-pago": faqTrafego };

export const rotas: Rota[] = ROTAS.map((r) => ({ ...r, faq: FAQ[r.caminho] }));
export const naoEncontrada = NAO_ENCONTRADA;
export { dadosDa };

export function render(caminho: string) {
  return renderToString(
    <Router ssrPath={caminho}>
      <App />
    </Router>
  );
}
