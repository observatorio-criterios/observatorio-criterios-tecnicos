import { useEffect, useMemo, useState } from "react";
import { normStr } from "../data/normalize";
import { registerWebMcpTools } from "../agents/webmcp";
import { useTheme } from "./hooks/useTheme";
import { useCriteriaData } from "./hooks/useCriteriaData";
import Header from "./components/layout/Header";
import Hero from "./components/home/Hero";
import Methodology from "./components/home/Methodology";
import CriteriaExplorer from "./components/criteria/CriteriaExplorer";
import Entities from "./components/home/Entities";
import CalendarSection from "./components/home/CalendarSection";
import EmbedSection from "./components/home/EmbedSection";
import EmbedBrand from "./components/layout/EmbedBrand";
import Footer from "./components/layout/Footer";

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const data = useCriteriaData();
  const { services, criteriaData, dataUpdatedAt } = data;
  const [activeSvc, setActiveSvc] = useState<string>("eess-c");

  // WebMCP (opcional, no-op si el navegador no soporta document.modelContext):
  // re-registra las herramientas cada vez que cambian los datos o los servicios.
  useEffect(() => {
    return registerWebMcpTools(criteriaData, services);
  }, [criteriaData, services]);

  // Filtrar a un solo sector desde la URL, ej. ?sector=MINSA
  const [sectorFilter, setSectorFilter] = useState<string | null>(null);

  useEffect(() => {
    const sector = new URLSearchParams(window.location.search).get("sector");
    if (!sector) return;
    setSectorFilter(sector);
    const match = services.find((s) => normStr(s.sector).includes(normStr(sector)));
    if (match) setActiveSvc(match.key);
  }, [services]);

  const visibleServices = useMemo(() => {
    if (!sectorFilter) return services;
    const matches = services.filter((s) => normStr(s.sector).includes(normStr(sectorFilter)));
    return matches.length > 0 ? matches : services;
  }, [services, sectorFilter]);

  // Modo de inserción sin encabezado (?embed=1), para usar dentro de un <iframe>.
  const [isEmbed] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return new URLSearchParams(window.location.search).get("embed") === "1";
  });

  // Notifica al sitio anfitrión la altura real del contenido para que ajuste el iframe.
  useEffect(() => {
    if (!isEmbed || typeof window === "undefined" || window.parent === window) return;
    const postHeight = () => {
      window.parent.postMessage(
        { source: "observatorio-criterios", type: "resize", height: document.documentElement.scrollHeight },
        "*"
      );
    };
    postHeight();
    const observer = new ResizeObserver(postHeight);
    observer.observe(document.documentElement);
    return () => observer.disconnect();
  }, [isEmbed]);

  return (
    <div className="min-h-screen flex flex-col selection:bg-blue-100 selection:text-slate-900">
      {!isEmbed && <Header theme={theme} toggleTheme={toggleTheme} />}
      <main className="flex-1">
        {!isEmbed && (
          <Hero
            visibleServices={visibleServices}
            activeSvc={activeSvc}
            setActiveSvc={setActiveSvc}
            criteriaData={criteriaData}
          />
        )}
        <CriteriaExplorer
          {...data}
          visibleServices={visibleServices}
          activeSvc={activeSvc}
          setActiveSvc={setActiveSvc}
        />
        {!isEmbed && <Methodology dataUpdatedAt={dataUpdatedAt} />}
        {!isEmbed && <Entities />}
        {!isEmbed && <CalendarSection />}
        {!isEmbed && <EmbedSection />}
        {isEmbed && <EmbedBrand />}
      </main>
      {!isEmbed && <Footer />}
    </div>
  );
}
