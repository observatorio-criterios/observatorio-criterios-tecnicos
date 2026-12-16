import { useState } from "react";
import { withBase } from "../data/assetPath";
import { Menu, X, Sun, Moon } from "lucide-react";

export default function Header({ theme, toggleTheme }: { theme: "light" | "dark"; toggleTheme: () => void }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  return (
    <header className="sticky top-0 z-30 bg-[#1a2332] text-white shadow-md">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 flex items-center justify-between min-h-[64px]">
        <a
          href="#inicio"
          className="flex items-center gap-3 text-white no-underline group"
          aria-label="Universidad del Pacífico, Escuela de Gestión Pública"
        >
          <img
            src={withBase("/logos/pacifico-egp-up.png")}
            alt="Universidad del Pacífico - Escuela de Gestión Pública"
            className="h-10 w-auto object-contain shrink-0 drop-shadow-xs"
          />
          <div className="hidden sm:block w-[1px] h-8 bg-white/25 mx-1" />
          <div className="hidden sm:flex flex-col">
            <span className="text-[12px] leading-tight text-white font-semibold">
              Observatorio de Criterios Técnicos
            </span>
            <span className="text-[10px] text-slate-300">Expedientes Técnicos Subnacionales</span>
          </div>
        </a>

        <div className="flex items-center gap-3">
          <nav className="hidden md:flex items-center gap-5 text-[12px] font-medium tracking-wide uppercase">
            <a
              href="#inicio"
              className="text-white/85 hover:text-white hover:border-b-2 hover:border-white/60 py-1 transition-colors no-underline"
            >
              Inicio
            </a>
            <a
              href="#nota"
              className="text-white/85 hover:text-white hover:border-b-2 hover:border-white/60 py-1 transition-colors no-underline"
            >
              Nota metodológica
            </a>
            <a
              href="#criterios"
              className="text-white/85 hover:text-white hover:border-b-2 hover:border-white/60 py-1 transition-colors no-underline"
            >
              Criterios
            </a>
            <a
              href="#entidades"
              className="text-white/85 hover:text-white hover:border-b-2 hover:border-white/60 py-1 transition-colors no-underline"
            >
              Entidades
            </a>
            <a
              href="#calendario"
              className="text-white/85 hover:text-white hover:border-b-2 hover:border-white/60 py-1 transition-colors no-underline"
            >
              Calendario
            </a>
            <a
              href="#insertar"
              className="text-white/85 hover:text-white hover:border-b-2 hover:border-white/60 py-1 transition-colors no-underline"
            >
              Insertar
            </a>
            <a
              href="#contacto"
              className="text-white/85 hover:text-white hover:border-b-2 hover:border-white/60 py-1 transition-colors no-underline"
            >
              Contacto
            </a>
          </nav>

          {/* Dark / Light Toggle */}
          <button
            onClick={toggleTheme}
            className="p-2 text-white/80 hover:text-white rounded hover:bg-white/10 transition-colors"
            title={theme === "dark" ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
            aria-label="Alternar tema claro y oscuro"
          >
            {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          {/* Mobile menu trigger */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 text-white/90 border border-white/30 rounded hover:bg-white/10"
            aria-expanded={mobileMenuOpen}
            aria-label="Abrir menú"
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile menu dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#243044] border-t border-white/10 px-6 py-4 flex flex-col gap-3">
          <a
            href="#inicio"
            onClick={() => setMobileMenuOpen(false)}
            className="text-sm font-medium text-white/90 hover:text-white py-1 border-b border-white/10 no-underline"
          >
            Inicio
          </a>
          <a
            href="#nota"
            onClick={() => setMobileMenuOpen(false)}
            className="text-sm font-medium text-white/90 hover:text-white py-1 border-b border-white/10 no-underline"
          >
            Nota metodológica
          </a>
          <a
            href="#criterios"
            onClick={() => setMobileMenuOpen(false)}
            className="text-sm font-medium text-white/90 hover:text-white py-1 border-b border-white/10 no-underline"
          >
            Criterios técnicos
          </a>
          <a
            href="#entidades"
            onClick={() => setMobileMenuOpen(false)}
            className="text-sm font-medium text-white/90 hover:text-white py-1 border-b border-white/10 no-underline"
          >
            Entidades convocadas
          </a>
          <a
            href="#calendario"
            onClick={() => setMobileMenuOpen(false)}
            className="text-sm font-medium text-white/90 hover:text-white py-1 border-b border-white/10 no-underline"
          >
            Calendario de mesas
          </a>
          <a
            href="#insertar"
            onClick={() => setMobileMenuOpen(false)}
            className="text-sm font-medium text-white/90 hover:text-white py-1 border-b border-white/10 no-underline"
          >
            Insertar en tu sitio
          </a>
          <a
            href="#contacto"
            onClick={() => setMobileMenuOpen(false)}
            className="text-sm font-medium text-white/90 hover:text-white py-1 no-underline"
          >
            Contacto
          </a>
        </div>
      )}
    </header>
  );
}
