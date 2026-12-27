import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  Search,
  ChevronDown,
  Menu,
  X,
  ShieldCheck,
  Sparkles,
  BookOpen,
  Headphones,
  HeartHandshake,
  LayoutGrid,
  Radio,
  CalendarDays
} from 'lucide-react';
import { AuthModal } from '../common/AuthModal';

interface HeaderProps {
  onToggleMobileNav: () => void;
  isMobileNavOpen: boolean;
}

export const Header: React.FC<HeaderProps> = ({ onToggleMobileNav, isMobileNavOpen }) => {
  const {
    activeUser,
    isPriest,
    setIsSearchModalOpen,
    activeTab,
    setActiveTab,
    setViewMode,
    isAuthModalOpen,
    setIsAuthModalOpen
  } = useApp();

  return (
    <>
      <header className="sticky top-0 z-40 bg-[#FAF7F2]/95 backdrop-blur-md border-b border-stone-200/80 transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-18 gap-3">
            {/* Left: Primary Brand Identity -> Aquí y Ahora Audiovisual */}
            <div
              className="flex items-center space-x-3 cursor-pointer group"
              onClick={() => setActiveTab('canal_espiritual')}
            >
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-stone-900 via-[#1f1915] to-emerald-950 flex items-center justify-center text-emerald-400 shadow-md ring-1 ring-emerald-500/30 group-hover:scale-105 transition-transform">
                <Headphones className="w-5 h-5 stroke-[2]" />
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <h1 className="text-xl sm:text-2xl font-bold font-serif-sacred text-stone-900 tracking-wide leading-none">
                    Aquí y Ahora
                  </h1>
                  <span className="hidden sm:inline-flex items-center space-x-1 px-2 py-0.5 text-[10px] uppercase font-bold tracking-wider rounded-full bg-stone-900 text-emerald-300 border border-stone-700">
                    <Radio className="w-2.5 h-2.5 animate-pulse" />
                    <span>Videos & Podcasts</span>
                  </span>
                </div>
                <p className="text-[11px] sm:text-xs text-stone-500 font-medium tracking-tight mt-0.5">
                  Conexión espiritual y vida cotidiana • Proseminario Comunidad de Cristianos
                </p>
              </div>
            </div>

            {/* Right: Primary / Secondary Switchers, Search & Profile */}
            <div className="flex items-center space-x-2 sm:space-x-2.5">
              {/* Primary Pill: Videos & Podcasts */}
              <button
                type="button"
                onClick={() => setActiveTab('canal_espiritual')}
                className={`hidden lg:flex items-center space-x-1.5 px-3.5 py-1.5 rounded-full border text-xs font-bold transition-all cursor-pointer ${
                  activeTab === 'canal_espiritual'
                    ? 'bg-emerald-600 text-white border-emerald-700 shadow-xs'
                    : 'bg-stone-900 hover:bg-stone-800 text-stone-100 border-stone-700'
                }`}
                title="Ir a la página principal de Videos y Podcasts"
              >
                <Headphones className="w-3.5 h-3.5" />
                <span>Videos & Podcasts</span>
              </button>

              {/* Secondary Pill: Portal Proseminario */}
              <button
                type="button"
                onClick={() =>
                  setActiveTab(activeTab === 'canal_espiritual' ? 'inicio' : activeTab)
                }
                className={`hidden xl:flex items-center space-x-1.5 px-3 py-1.5 rounded-full border text-xs font-medium transition-colors cursor-pointer ${
                  activeTab !== 'canal_espiritual'
                    ? 'bg-stone-900 text-amber-200 border-stone-800'
                    : 'bg-white hover:bg-stone-100 text-stone-600 border-stone-200'
                }`}
                title="Explorar espacios formativos del Proseminario"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>Comunidad & Cursada</span>
              </button>

              {/* Eventbrite-style Encounter Pill */}
              <button
                type="button"
                onClick={() => setViewMode('event')}
                className="hidden sm:flex items-center space-x-1.5 px-3 py-1.5 rounded-full bg-[#4A1D5E] hover:bg-[#3B154C] text-white border border-[#4A1D5E] text-xs font-bold transition-colors cursor-pointer shadow-xs"
                title="Inscripción al encuentro Nutrición Espiritual — Sábado 9 de enero"
              >
                <CalendarDays className="w-3.5 h-3.5 text-[#F0D496]" />
                <span>Encuentro 9 Ene</span>
              </button>

              {/* Secondary Pill: Campaña Solidaria */}
              <button
                type="button"
                onClick={() => setViewMode('landing')}
                className="hidden md:flex items-center space-x-1.5 px-3 py-1.5 rounded-full bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-xs font-medium transition-colors cursor-pointer"
                title="Ver campaña solidaria de inmersión"
              >
                <HeartHandshake className="w-3.5 h-3.5 text-amber-700" />
                <span>Campaña Inmersión</span>
              </button>

              {/* Omni Search Button */}
              <button
                type="button"
                onClick={() => setIsSearchModalOpen(true)}
                className="flex items-center space-x-2 px-3 py-2 text-stone-500 hover:text-stone-800 bg-stone-100 hover:bg-stone-200/70 border border-stone-200/80 rounded-xl text-xs font-medium transition-all cursor-pointer"
                title="Buscar episodios, textos o temas (Ctrl + K)"
              >
                <Search className="w-4 h-4 text-stone-500" />
                <span className="hidden sm:inline text-stone-600">Buscar...</span>
                <kbd className="hidden lg:inline text-[10px] bg-white border border-stone-300 text-stone-400 px-1.5 py-0.5 rounded font-mono">
                  ⌘K
                </kbd>
              </button>

              {/* Active User Switcher Pill */}
              <button
                type="button"
                onClick={() => setIsAuthModalOpen(true)}
                className={`flex items-center space-x-2 p-1 sm:px-2.5 sm:py-1.5 rounded-xl border transition-all text-left cursor-pointer ${
                  isPriest
                    ? 'border-amber-400 bg-amber-50/70 hover:bg-amber-100/60'
                    : 'border-stone-200 bg-white hover:border-amber-300 hover:bg-amber-50/40'
                }`}
                title="Cambiar usuario, inscribirme o acceder como gestor"
              >
                {activeUser.avatar ? (
                  <img
                    src={activeUser.avatar}
                    alt={activeUser.name}
                    className={`w-8 h-8 rounded-full object-cover border ${
                      isPriest ? 'border-amber-400 ring-2 ring-amber-300/60' : 'border-stone-200'
                    }`}
                  />
                ) : (
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold font-serif ${
                      isPriest
                        ? 'bg-amber-800 text-amber-100 ring-2 ring-amber-300/60'
                        : 'bg-stone-800 text-stone-100'
                    }`}
                  >
                    {activeUser.name.charAt(0).toUpperCase()}
                  </div>
                )}
                <div className="hidden sm:block">
                  <div className="flex items-center space-x-1">
                    <span className="text-xs font-semibold text-stone-800 leading-tight">
                      {activeUser.name}
                    </span>
                    {isPriest && <ShieldCheck className="w-3.5 h-3.5 text-amber-700" />}
                    {activeUser.role === 'coordinador' && (
                      <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                    )}
                    {activeUser.role === 'estudiante' && (
                      <BookOpen className="w-3.5 h-3.5 text-stone-500" />
                    )}
                  </div>
                  <span className="text-[10px] text-stone-500 capitalize block leading-tight">
                    {isPriest ? 'Sacerdote Gestor' : activeUser.role}
                  </span>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-stone-400 hidden sm:block" />
              </button>

              {/* Mobile menu hamburger toggle */}
              <button
                type="button"
                onClick={onToggleMobileNav}
                className="md:hidden p-2 rounded-xl text-stone-600 hover:bg-stone-100 transition-colors cursor-pointer"
                aria-label="Abrir menú"
              >
                {isMobileNavOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Auth and Participant Inscription Modal */}
      <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />
    </>
  );
};
