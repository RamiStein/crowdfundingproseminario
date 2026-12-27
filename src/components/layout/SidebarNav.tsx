import React from 'react';
import { useApp, ActiveTab } from '../../context/AppContext';
import {
  LayoutGrid,
  MapPin,
  HeartHandshake,
  UserCheck,
  GraduationCap,
  Video,
  Newspaper,
  CalendarDays,
  Headphones,
  Radio,
  ExternalLink
} from 'lucide-react';

interface SidebarNavProps {
  onItemClick?: () => void;
}

export const SidebarNav: React.FC<SidebarNavProps> = ({ onItemClick }) => {
  const {
    activeTab,
    setActiveTab,
    setViewMode,
    fundraiser,
    availableUsers,
    articles,
    classes,
    mediaEpisodes
  } = useApp();

  const percentage = Math.round((fundraiser.currentAmount / fundraiser.goalAmount) * 100);

  const secondaryItems: Array<{
    id: ActiveTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: string | number;
    badgeColor?: string;
  }> = [
    {
      id: 'inicio',
      label: 'Resumen del Portal',
      icon: LayoutGrid
    },
    {
      id: 'inmersion',
      label: 'Inmersión Granja Épicos',
      icon: MapPin,
      badge: 'Ene 11-20',
      badgeColor: 'bg-emerald-50 text-emerald-800 border-emerald-200'
    },
    {
      id: 'recaudacion',
      label: 'Fondo Solidario',
      icon: HeartHandshake,
      badge: `${percentage}%`,
      badgeColor: 'bg-amber-50 text-amber-900 border-amber-200'
    },
    {
      id: 'calendario_clases',
      label: 'Calendario de Clases',
      icon: CalendarDays,
      badge: classes.length
    },
    {
      id: 'estudio',
      label: 'Estudio & Bibliografía',
      icon: GraduationCap
    },
    {
      id: 'salas_cartelera',
      label: 'Salas & Cartelera',
      icon: Video
    },
    {
      id: 'noticias',
      label: 'Cartas Pastorales',
      icon: Newspaper,
      badge: articles.length
    },
    {
      id: 'asistencia',
      label: 'Comunidad & Asistencia',
      icon: UserCheck,
      badge: availableUsers.length
    }
  ];

  const handleSelect = (tab: ActiveTab) => {
    setActiveTab(tab);
    if (onItemClick) onItemClick();
  };

  const isStreamingActive = activeTab === 'canal_espiritual';

  return (
    <aside className="w-full md:w-64 shrink-0 space-y-4">
      {/* PRIMARY BLOCK: Aquí y Ahora Audiovisual Platform */}
      <div className="bg-gradient-to-br from-[#191512] via-[#14110f] to-[#0f1712] rounded-2xl border border-stone-800 p-3 text-white shadow-md space-y-2">
        <div className="px-2 pt-1 flex items-center justify-between text-[10px] font-bold uppercase tracking-widest text-emerald-400">
          <span className="flex items-center space-x-1.5">
            <Radio className="w-3 h-3 animate-pulse" />
            <span>Espacio Principal</span>
          </span>
          <span className="text-stone-400 font-mono">{mediaEpisodes.length} ep.</span>
        </div>

        <button
          type="button"
          onClick={() => handleSelect('canal_espiritual')}
          className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
            isStreamingActive
              ? 'bg-emerald-500 text-stone-950 shadow-md'
              : 'bg-white/10 hover:bg-white/15 text-white'
          }`}
        >
          <div className="flex items-center space-x-2.5 truncate">
            <Headphones
              className={`w-4 h-4 shrink-0 ${
                isStreamingActive ? 'text-stone-950' : 'text-emerald-400'
              }`}
            />
            <span className="truncate">Aquí y Ahora • Media</span>
          </div>
          <span
            className={`text-[10px] px-2 py-0.5 rounded-full font-bold shrink-0 ${
              isStreamingActive
                ? 'bg-stone-950/15 text-stone-950'
                : 'bg-emerald-500/20 text-emerald-300'
            }`}
          >
            Play
          </span>
        </button>

        <p className="px-2 pb-1 text-[11px] text-stone-400 leading-snug">
          Videos, podcasts y meditaciones sobre conexión espiritual y vida cotidiana.
        </p>
      </div>

      {/* SECONDARY BLOCK: Comunidad & Proseminario */}
      <nav className="bg-white rounded-2xl border border-stone-200/90 p-3 shadow-2xs space-y-1">
        <div className="px-3 py-1.5 text-[10px] font-bold text-stone-400 uppercase tracking-wider">
          Espacios del Proseminario
        </div>

        {secondaryItems.map(item => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all group cursor-pointer ${
                isActive
                  ? 'bg-stone-900 text-white shadow-2xs font-semibold'
                  : 'text-stone-600 hover:text-stone-900 hover:bg-[#F9F7F4]'
              }`}
            >
              <div className="flex items-center space-x-2.5 truncate">
                <Icon
                  className={`w-4 h-4 transition-colors shrink-0 ${
                    isActive ? 'text-amber-300' : 'text-stone-400 group-hover:text-amber-700'
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </div>

              {item.badge !== undefined && (
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ml-2 shrink-0 border ${
                    isActive
                      ? 'bg-white/15 text-stone-100 border-white/20'
                      : item.badgeColor || 'bg-stone-100 text-stone-500 border-stone-200'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}

        <div className="pt-2 mt-2 border-t border-stone-100 space-y-1">
          <button
            type="button"
            onClick={() => {
              setViewMode('event');
              if (onItemClick) onItemClick();
            }}
            className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold bg-[#4A1D5E] hover:bg-[#3B154C] text-white transition-colors cursor-pointer shadow-2xs"
          >
            <span className="flex items-center space-x-2 truncate">
              <CalendarDays className="w-4 h-4 text-[#F0D496] shrink-0" />
              <span className="truncate">Encuentro 9 Ene • Inscripción</span>
            </span>
            <ExternalLink className="w-3.5 h-3.5 text-[#F0D496]/80 shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => {
              setViewMode('landing');
              if (onItemClick) onItemClick();
            }}
            className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium text-amber-900 hover:bg-amber-50/80 transition-colors cursor-pointer"
          >
            <span className="flex items-center space-x-2 truncate">
              <HeartHandshake className="w-4 h-4 text-amber-700 shrink-0" />
              <span className="truncate">Página Campaña Solidaria</span>
            </span>
            <ExternalLink className="w-3.5 h-3.5 text-amber-700/70 shrink-0" />
          </button>
        </div>
      </nav>
    </aside>
  );
};
