import { ArrowRight, Check } from "lucide-react";
import { whatsappUrl } from "@/lib/leadIntegration";

/* Apresentação do Sistema Anive no site da Valentis Solutions, na identidade visual
   da marca Anive (canvas "Logo Anive"): noite #061029, símbolo cubo-A, Outfit nos
   títulos e o descritor em Noto Serif. Ilustração abstrata da marca, sem captura nem desenho da interface. */
export const ANILLE_URL = "https://anive.sovalentis.com";
// Anive para empresas de serviço (05/12: o Início do portal passou a apresentar todas as edições)
export const ANIVE_SERVICOS_URL = "https://anive.sovalentis.com/servicos/";
export const ANIVE_BOX_URL = "https://anive.sovalentis.com/box/";
// Venda assistida: o CTA é a demo de 30 min por vídeo no WhatsApp, com a nossa
// equipe compartilhando a tela. O site agenda a demo; não abre acesso.
export const ANIVE_DEMO_URL = whatsappUrl("Olá! Quero agendar uma demo de 30 min do Sistema Anive por vídeo no WhatsApp.");
export const ANIVE_IMOB_URL = "https://anive.sovalentis.com/imob/";
export const ANIVE_ESCOLA_URL = "https://anive.sovalentis.com/escola/";
export const ANIVE_VISTORIA_URL = "https://anive.sovalentis.com/vistoria/";
// OSC ainda não tem página própria no portal nem logo no kit deste site: a faixa abre a demo
// pelo WhatsApp (não inventar rota /osc/ nem redesenhar logo). Trocar pelo link do portal quando existir.
export const ANIVE_OSC_DEMO_URL = whatsappUrl("Olá! Quero agendar uma demo de 30 min do Anive OSC por vídeo no WhatsApp.");

const destaques = [
  "Demo de 30 min com a nossa equipe, por vídeo no WhatsApp",
  "Garantia de 7 dias, com reembolso total",
  "Programa Fundador até 31/01/2027: 30% de desconto na mensalidade enquanto a assinatura estiver ativa (preços na página de cada edição)",
  "Sem fidelidade no plano mensal: cancele quando quiser",
  "No computador e no celular",
];

const modulos = ["Box: aulas, check-in e app do aluno", "Imob: vendas, locação e repasse por Pix", "OSC: famílias, atendidos e prestação de contas", "Cobrança e financeiro", "Nota fiscal", "Suporte da Valentis Solutions"];

export default function AnilleShowcase({ id = "anille", compacto = false }: { id?: string; compacto?: boolean }) {
  return (
    <section id={id} className={`anille-vitrine ${compacto ? "anille-vitrine-compacta" : ""}`} aria-labelledby={`${id}-titulo`}>
      <div className="container anille-grid">
        <div className="anille-texto">
          <img className="anille-logo" src="/assets/anive/anive-logo-branco.svg" width="808" height="280" alt="Anive" />
          <p className="anille-descritor">Um produto Valentis Solutions</p>
          <h2 id={`${id}-titulo`} className="anille-titulo">Box, Imob e OSC na frente.</h2>
          <p className="anille-copy">
            O Sistema Anive, por Valentis Solutions, é a plataforma de gestão por assinatura feita por nicho: boxes de CrossFit e HYROX e estúdios de Pilates, imobiliárias e organizações sociais (OSC), com edições também para vistoria de imóveis, escolas e empresas de serviço.
          </p>
          <ul className="anille-modulos" aria-label="O que vem no Anive">
            {modulos.map(m => <li key={m}>{m}</li>)}
          </ul>
          <div className="anille-acoes">
            <a className="anille-btn anille-btn-pri" href={ANILLE_URL}>Conhecer o Anive <ArrowRight size={17} aria-hidden="true" /></a>
            <a className="anille-btn anille-btn-sec" href={ANIVE_DEMO_URL} target="_blank" rel="noopener noreferrer">Agendar demo de 30 min</a>
          </div>
          <ul className="anille-destaques">
            {destaques.map(d => <li key={d}><Check size={15} aria-hidden="true" />{d}</li>)}
          </ul>
          <p className="anive-edicoes-titulo">Edições do Anive por nicho</p>
          <a className="anive-box-faixa anive-faixa-prioritaria" href={ANIVE_BOX_URL}>
            <span className="anive-faixa-ordem" aria-hidden="true">01</span>
            <img className="anive-box-faixa-logo" src="/assets/anive/anive-box-branco.svg" width="1219" height="280" alt="Anive Box" /><span>para boxes de CrossFit e HYROX, academias e estúdios de Pilates: aulas e check-in, app do aluno pelo link, cronômetro na TV, venda no balcão com o Anive Pay e mensalidade por link e Pix.</span>
            <ArrowRight size={17} aria-hidden="true" />
          </a>
          <a className="anive-box-faixa anive-imob-faixa anive-faixa-prioritaria" href={ANIVE_IMOB_URL}>
            <span className="anive-faixa-ordem" aria-hidden="true">02</span>
            <img className="anive-box-faixa-logo" src="/assets/anive/anive-imob-branco.svg" width="1240" height="280" alt="Anive Imob" /><span>para imobiliárias e corretores: vendas com CRM e plantão, locação com cobrança do aluguel, repasse por Pix, seguro incêndio e notas do mês. A vistoria com IA é contratada à parte.</span>
            <ArrowRight size={17} aria-hidden="true" />
          </a>
          <a className="anive-box-faixa anive-osc-faixa anive-faixa-prioritaria" href={ANIVE_OSC_DEMO_URL} target="_blank" rel="noopener noreferrer">
            <span className="anive-faixa-ordem" aria-hidden="true">03</span><img className="anive-box-faixa-logo" src="/assets/anive/anive-logo-branco.svg" width="808" height="280" alt="Anive" /><span><strong>OSC</strong> para organizações sociais: famílias e atendidos, presença, documentos e prestação de contas, sem chamar atendido de aluno. Agende a demo de 30 min.</span>
            <ArrowRight size={17} aria-hidden="true" />
          </a>
          <a className="anive-box-faixa anive-vistoria-faixa anive-faixa-secundaria" href={ANIVE_VISTORIA_URL}>
            <span className="anive-box-selo">Novo</span>
            <img className="anive-box-faixa-logo" src="/assets/anive/anive-vistoria-branco.svg" width="1530" height="280" alt="Anive Vistoria" /><span>vistoria de imóveis com IA para imobiliárias, corretores e vistoriadores: laudo pronto no celular e o inquilino responde e assina pelo link.</span>
            <ArrowRight size={17} aria-hidden="true" />
          </a>
          <a className="anive-box-faixa anive-escola-faixa anive-faixa-secundaria" href={ANIVE_ESCOLA_URL}>
            <img className="anive-box-faixa-logo" src="/assets/anive/anive-escola-branco.svg" width="1530" height="280" alt="Anive Escola" /><span>para escolas de música e dança e bandas: chamada, horário fixo com substituição de professores e documentos assinados pelo app. Organização social é a edição OSC, acima.</span>
            <ArrowRight size={17} aria-hidden="true" />
          </a>
        </div>
        {!compacto && (
          <figure className="anive-beneficio-arte" role="img" aria-label="Ilustração abstrata do Sistema Anive, sem exibição da interface">
            <svg viewBox="0 0 1200 900" aria-hidden="true" focusable="false">
              <defs>
                <linearGradient id="anive-beneficio-grad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#FF2FD2" />
                  <stop offset=".52" stopColor="#6A1BFF" />
                  <stop offset="1" stopColor="#00E5FF" />
                </linearGradient>
              </defs>
              <rect width="1200" height="900" rx="42" fill="#061029" />
              <circle cx="930" cy="150" r="330" fill="url(#anive-beneficio-grad)" opacity=".3" />
              <circle cx="180" cy="760" r="240" fill="#00E5FF" opacity=".14" />
              <path d="M-60 700 C260 520 430 820 760 610 S1080 330 1280 470" fill="none" stroke="url(#anive-beneficio-grad)" strokeWidth="42" strokeLinecap="round" />
              <path d="M90 210 C360 90 610 300 900 150" fill="none" stroke="#00E5FF" strokeWidth="12" strokeLinecap="round" opacity=".55" />
              <circle cx="260" cy="560" r="74" fill="none" stroke="#fff" strokeWidth="16" opacity=".9" />
              <circle cx="410" cy="430" r="34" fill="#FF2FD2" />
              <circle cx="850" cy="390" r="56" fill="none" stroke="#fff" strokeWidth="14" opacity=".75" />
            </svg>
            <figcaption>
              <span>Demonstração guiada</span>
              <strong>Veja funcionando, com a nossa equipe</strong>
              <small>Demo de 30 min por vídeo no WhatsApp, garantia de 7 dias e Programa Fundador até 31/01/2027.</small>
            </figcaption>
          </figure>
        )}
      </div>
    </section>
  );
}
