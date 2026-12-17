import { useEffect } from "react";
import { Route, Router as WouterRouter, Switch, useLocation } from "wouter";
import Home from "@/pages/Home";
import Services from "@/pages/Services";
import Plans from "@/pages/Plans";
import Diagnostic from "@/pages/Diagnostic";
import TrafegoPago from "@/pages/TrafegoPago";
import Systems from "@/pages/Systems";
import About from "@/pages/About";
import Aproxima from "@/pages/Aproxima";
import Regiao from "@/pages/Regiao";
import { rotaDe, SITE } from "@/lib/seo";
import { DataDeletion, Privacy, Terms } from "@/pages/Legal";
import NotFound from "@/pages/NotFound";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import ErrorBoundary from "@/components/ErrorBoundary";
import { ThemeProvider } from "@/contexts/ThemeContext";

// Navegação interna volta ao topo (exceto quando o link aponta para uma âncora)
function ScrollToTop() {
  const [location] = useLocation();
  useEffect(() => { if (!window.location.hash) window.scrollTo(0, 0); }, [location]);
  return null;
}

// Título, descrição e endereço canônico de cada página também na navegação dentro do site
// (o HTML de cada página já sai com eles da pré-renderização).
function useSeo() {
  const [location] = useLocation();
  useEffect(() => {
    const rota = rotaDe(location);
    const meta = (seletor: string, atributo: string, valor: string) => { const el = document.head.querySelector(seletor); if (el) el.setAttribute(atributo, valor); };
    document.title = rota.titulo;
    meta('meta[name="description"]', "content", rota.descricao);
    meta('meta[property="og:title"]', "content", rota.titulo);
    meta('meta[property="og:description"]', "content", rota.descricao);
    meta('meta[property="og:url"]', "content", SITE + (rota.caminho === "/" ? "/" : rota.caminho));
    meta('link[rel="canonical"]', "href", SITE + (rota.caminho === "/" ? "/" : rota.caminho));
  }, [location]);
}

function Seo() { useSeo(); return null; }

function Router() {
  return (
    <WouterRouter>
      <ScrollToTop />
      <Seo />
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/trafego-pago" component={TrafegoPago} />
        <Route path="/servicos" component={Services} />
        <Route path="/planos" component={Plans} />
        <Route path="/diagnostico" component={Diagnostic} />
        <Route path="/sistemas" component={Systems} />
        <Route path="/sobre" component={About} />
        <Route path="/aproxima" component={Aproxima} />
        <Route path="/maringa-e-regiao" component={Regiao} />
        <Route path="/privacidade" component={Privacy} />
        <Route path="/termos" component={Terms} />
        <Route path="/exclusao-de-dados" component={DataDeletion} />
        <Route path="/404" component={NotFound} />
        <Route component={NotFound} />
      </Switch>
    </WouterRouter>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
