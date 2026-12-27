import React, { useMemo, useState } from 'react';
import { useApp, ActiveTab } from '../../context/AppContext';
import { MediaCategory, MediaEpisode, MediaFormat } from '../../types';
import { Modal } from '../common/Modal';
import { AuthModal } from '../common/AuthModal';
import {
  Play,
  Pause,
  Headphones,
  Video,
  Heart,
  Sparkles,
  Plus,
  Search,
  Clock,
  Radio,
  BookOpen,
  Sun,
  Sprout,
  Flame,
  MessageCircle,
  ChevronDown,
  ChevronRight,
  Library,
  Compass,
  User,
  Activity,
  ListVideo,
  MapPin,
  HeartHandshake,
  CalendarDays,
  GraduationCap,
  Newspaper,
  UserCheck,
  LayoutGrid,
  PanelRightClose,
  PanelRightOpen,
  PanelLeftClose,
  PanelLeftOpen,
  X
} from 'lucide-react';

const CATEGORY_META: Record<
  MediaCategory,
  {
    label: string;
    shortDesc: string;
    gradient: string;
    badgeClass: string;
    dotColor: string;
    icon: React.ComponentType<{ className?: string }>;
  }
> = {
  vida_cotidiana: {
    label: 'Lo Sagrado en lo Cotidiano',
    shortDesc: 'Trabajo, hogar, mesa y presencia diaria',
    gradient: 'from-amber-700 via-amber-900 to-[#121212]',
    badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    dotColor: 'bg-amber-400',
    icon: Sun
  },
  meditacion_ritmo: {
    label: 'Meditación & Ritmo Diario',
    shortDesc: 'Mañana, pausa del mediodía y retrospectiva',
    gradient: 'from-indigo-800 via-slate-900 to-[#121212]',
    badgeClass: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
    dotColor: 'bg-indigo-400',
    icon: Sparkles
  },
  tierra_comunidad: {
    label: 'Tierra & Comunidad',
    shortDesc: 'Naturaleza, biodinámica e inmersión',
    gradient: 'from-emerald-700 via-emerald-950 to-[#121212]',
    badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    dotColor: 'bg-emerald-400',
    icon: Sprout
  },
  evangelio_vivo: {
    label: 'Evangelio Vivo',
    shortDesc: 'Cristología encarnada en los vínculos de hoy',
    gradient: 'from-rose-800 via-red-950 to-[#121212]',
    badgeClass: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
    dotColor: 'bg-rose-400',
    icon: Flame
  },
  conversaciones: {
    label: 'Conversaciones del Camino',
    shortDesc: 'Diálogos abiertos entre integrantes y sacerdotes',
    gradient: 'from-cyan-800 via-teal-950 to-[#121212]',
    badgeClass: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
    dotColor: 'bg-cyan-400',
    icon: MessageCircle
  }
};

export const SpiritualChannelModule: React.FC = () => {
  const {
    mediaEpisodes,
    favoriteEpisodeIds,
    currentEpisode,
    isPlayingMedia,
    playEpisode,
    toggleFavoriteEpisode,
    addMediaEpisode,
    setActiveTab,
    setViewMode,
    setIsSearchModalOpen,
    isAuthModalOpen,
    setIsAuthModalOpen,
    activeUser
  } = useApp();

  // Filter & Selection States
  const [selectedCategory, setSelectedCategory] = useState<MediaCategory | 'todos' | 'favoritos'>('todos');
  const [selectedFormat, setSelectedFormat] = useState<MediaFormat | 'todos'>('todos');
  const [selectedAuthorFilter, setSelectedAuthorFilter] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Focused Episode for Right Panel ("Now Playing / Author & Current Activity")
  const [focusedEpisodeId, setFocusedEpisodeId] = useState<string | null>(null);

  // Collapsible Sections in Left Panel (Dropdown Menus)
  const [isThemesOpen, setIsThemesOpen] = useState(true);
  const [isAuthorsOpen, setIsAuthorsOpen] = useState(true);
  const [isCommunitySpacesOpen, setIsCommunitySpacesOpen] = useState(false);

  // Responsive Sidebars Visibility
  const [isRightPanelVisible, setIsRightPanelVisible] = useState(true);
  const [isMobileLeftDrawerOpen, setIsMobileLeftDrawerOpen] = useState(false);
  const [isMobileRightDrawerOpen, setIsMobileRightDrawerOpen] = useState(false);

  // Upload Modal State
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newSubtitle, setNewSubtitle] = useState('');
  const [newAuthor, setNewAuthor] = useState(activeUser.name || 'Equipo del Proseminario');
  const [newAuthorRole, setNewAuthorRole] = useState(
    activeUser.role === 'sacerdote' ? 'Sacerdote del Proseminario' : 'Integrante del Proseminario'
  );
  const [newAuthorBio, setNewAuthorBio] = useState('');
  const [newCurrentActivity, setNewCurrentActivity] = useState('');
  const [newFormat, setNewFormat] = useState<MediaFormat>('video');
  const [newCategory, setNewCategory] = useState<MediaCategory>('vida_cotidiana');
  const [newMediaUrl, setNewMediaUrl] = useState('');
  const [newCoverImage, setNewCoverImage] = useState('');
  const [newDurationLabel, setNewDurationLabel] = useState('06:00');
  const [newDescription, setNewDescription] = useState('');
  const [newPracticePrompt, setNewPracticePrompt] = useState('');
  const [newNotes, setNewNotes] = useState('');
  const [newAmbientPreset, setNewAmbientPreset] = useState<
    'amanecer' | 'campana_altar' | 'tierra_viva' | 'retrospectiva'
  >('amanecer');

  // Unique authors list for left dropdown filter
  const uniqueAuthors = useMemo(() => {
    const map = new Map<string, { name: string; role: string; avatar?: string; count: number }>();
    mediaEpisodes.forEach(ep => {
      const existing = map.get(ep.author);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(ep.author, {
          name: ep.author,
          role: ep.authorRole,
          avatar: ep.authorAvatar || ep.coverImage,
          count: 1
        });
      }
    });
    return Array.from(map.values());
  }, [mediaEpisodes]);

  // Active / Focused Episode shown in the Right Panel
  const activeDetailEpisode: MediaEpisode | undefined = useMemo(() => {
    if (currentEpisode) {
      // If user explicitly clicked another row to inspect, show that; otherwise follow current playing episode
      if (focusedEpisodeId) {
        return mediaEpisodes.find(e => e.id === focusedEpisodeId) || currentEpisode;
      }
      return currentEpisode;
    }
    if (focusedEpisodeId) {
      return mediaEpisodes.find(e => e.id === focusedEpisodeId) || mediaEpisodes[0];
    }
    return mediaEpisodes.find(e => e.featured) || mediaEpisodes[0];
  }, [currentEpisode, focusedEpisodeId, mediaEpisodes]);

  // Filtered Episodes for Center Feed
  const filteredEpisodes = useMemo(() => {
    return mediaEpisodes.filter(ep => {
      if (selectedCategory === 'favoritos' && !favoriteEpisodeIds.includes(ep.id)) {
        return false;
      }
      if (
        selectedCategory !== 'todos' &&
        selectedCategory !== 'favoritos' &&
        ep.category !== selectedCategory
      ) {
        return false;
      }
      if (selectedFormat !== 'todos' && ep.format !== selectedFormat) {
        return false;
      }
      if (selectedAuthorFilter && ep.author !== selectedAuthorFilter) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const match =
          ep.title.toLowerCase().includes(q) ||
          ep.subtitle.toLowerCase().includes(q) ||
          ep.author.toLowerCase().includes(q) ||
          ep.description.toLowerCase().includes(q) ||
          ep.tags.some(t => t.toLowerCase().includes(q));
        if (!match) return false;
      }
      return true;
    });
  }, [
    mediaEpisodes,
    selectedCategory,
    selectedFormat,
    selectedAuthorFilter,
    searchQuery,
    favoriteEpisodeIds
  ]);

  // Other episodes by the same author (for Right Panel)
  const moreFromSameAuthor = useMemo(() => {
    if (!activeDetailEpisode) return [];
    return mediaEpisodes.filter(
      e => e.author === activeDetailEpisode.author && e.id !== activeDetailEpisode.id
    );
  }, [mediaEpisodes, activeDetailEpisode]);

  // Related episodes in same theme if author only has 1
  const relatedInTheme = useMemo(() => {
    if (!activeDetailEpisode) return [];
    return mediaEpisodes
      .filter(e => e.category === activeDetailEpisode.category && e.id !== activeDetailEpisode.id)
      .slice(0, 3);
  }, [mediaEpisodes, activeDetailEpisode]);

  const handleSelectAndPlay = (ep: MediaEpisode) => {
    setFocusedEpisodeId(ep.id);
    playEpisode(ep, true);
  };

  const handleInspectEpisode = (ep: MediaEpisode) => {
    setFocusedEpisodeId(ep.id);
    setIsRightPanelVisible(true);
    setIsMobileRightDrawerOpen(true);
  };

  const resetFilters = () => {
    setSelectedCategory('todos');
    setSelectedFormat('todos');
    setSelectedAuthorFilter(null);
    setSearchQuery('');
  };

  const secondaryCommunityLinks: Array<{
    id: ActiveTab | 'campana_landing' | 'encuentro_evento';
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'encuentro_evento', label: 'Encuentro 9 Ene • Inscripción', icon: CalendarDays },
    { id: 'inmersion', label: 'Inmersión Granja Épicos', icon: MapPin },
    { id: 'campana_landing', label: 'Campaña Solidaria', icon: HeartHandshake },
    { id: 'calendario_clases', label: 'Calendario de Clases', icon: CalendarDays },
    { id: 'estudio', label: 'Bibliografía & Dudas', icon: GraduationCap },
    { id: 'salas_cartelera', label: 'Salas & Cartelera', icon: Video },
    { id: 'noticias', label: 'Cartas Pastorales', icon: Newspaper },
    { id: 'asistencia', label: 'Comunidad & Asistencia', icon: UserCheck },
    { id: 'inicio', label: 'Tablero General', icon: LayoutGrid }
  ];

  const parseDurationToSeconds = (label: string): number => {
    const parts = label.trim().split(':').map(Number);
    if (parts.length === 2 && !Number.isNaN(parts[0]) && !Number.isNaN(parts[1])) {
      return parts[0] * 60 + parts[1];
    }
    return 360;
  };

  const detectSourceType = (url: string, format: MediaFormat): MediaEpisode['sourceType'] => {
    if (!url.trim()) return format === 'audio' ? 'ambient' : 'direct';
    if (url.includes('youtube.com') || url.includes('youtu.be')) return 'youtube';
    if (url.includes('drive.google.com')) return 'drive';
    return 'direct';
  };

  const handlePublishEpisode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const defaultCovers: Record<MediaCategory, string> = {
      vida_cotidiana:
        'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=80',
      meditacion_ritmo:
        'https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?auto=format&fit=crop&w=600&q=80',
      evangelio_vivo:
        'https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=600&q=80',
      tierra_comunidad: './video-poster.jpg',
      conversaciones:
        'https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=600&q=80'
    };

    const sourceType = detectSourceType(newMediaUrl, newFormat);

    addMediaEpisode({
      title: newTitle.trim(),
      subtitle:
        newSubtitle.trim() || 'Reflexión sobre conexión espiritual y presencia en la vida diaria',
      author: newAuthor.trim() || activeUser.name,
      authorRole: newAuthorRole.trim() || 'Comunidad del Proseminario',
      authorAvatar: activeUser.avatar || undefined,
      authorBio:
        newAuthorBio.trim() ||
        'Integrante de la plataforma Aquí y Ahora dedicada a tender puentes entre la espiritualidad y la vida cotidiana.',
      currentProjectOrActivity:
        newCurrentActivity.trim() ||
        'Participando en los ciclos de formación y producción audiovisual del Proseminario Latinoamericano.',
      category: newCategory,
      format: newFormat,
      durationLabel: newDurationLabel.trim() || '06:00',
      durationSeconds: parseDurationToSeconds(newDurationLabel),
      coverImage: newCoverImage.trim() || defaultCovers[newCategory],
      mediaUrl: newMediaUrl.trim(),
      sourceType,
      ambientPreset: sourceType === 'ambient' ? newAmbientPreset : undefined,
      description:
        newDescription.trim() ||
        'Contenido especializado del Proseminario para vincular la vida interior con el quehacer cotidiano.',
      dailyPracticePrompt: newPracticePrompt.trim() || undefined,
      transcriptOrNotes: newNotes.trim() || undefined,
      tags: [CATEGORY_META[newCategory].label, newFormat === 'video' ? 'Video' : 'Podcast']
    });

    setFocusedEpisodeId(null);
    setNewTitle('');
    setNewSubtitle('');
    setNewAuthorBio('');
    setNewCurrentActivity('');
    setNewMediaUrl('');
    setNewCoverImage('');
    setNewDescription('');
    setNewPracticePrompt('');
    setNewNotes('');
    setIsUploadModalOpen(false);
  };

  // Current Header Banner Gradient based on active theme
  const centerHeaderGradient =
    selectedCategory !== 'todos' && selectedCategory !== 'favoritos'
      ? CATEGORY_META[selectedCategory].gradient
      : selectedCategory === 'favoritos'
        ? 'from-emerald-800 via-emerald-950 to-[#121212]'
        : 'from-[#3b2919] via-[#1c1612] to-[#121212]';

  /* ---------------- LEFT SIDEBAR CONTENT (SPOTIFY LIBRARY & DROPDOWNS) ---------------- */
  const renderLeftSidebarContent = (closeMobile?: () => void) => (
    <div className="flex flex-col h-full gap-2 select-none">
      {/* Top Identity & Quick Home Card */}
      <div className="bg-[#121212] rounded-xl p-4 border border-white/[0.06] space-y-3">
        <div
          onClick={() => {
            resetFilters();
            if (closeMobile) closeMobile();
          }}
          className="flex items-center space-x-3 cursor-pointer group"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-700 text-black flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform shrink-0">
            <Radio className="w-5 h-5 stroke-[2.2]" />
          </div>
          <div className="min-w-0">
            <h1 className="font-serif-sacred font-bold text-lg text-white leading-none tracking-wide">
              Aquí y Ahora
            </h1>
            <span className="text-[11px] text-neutral-400 block truncate mt-0.5">
              Espíritu & Vida Cotidiana
            </span>
          </div>
        </div>

        <div className="space-y-1 pt-1">
          <button
            type="button"
            onClick={() => {
              setViewMode('event');
              if (closeMobile) closeMobile();
            }}
            className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-[#4A1D5E] to-[#2E5526] hover:brightness-110 text-white border border-white/15 shadow-sm transition-all cursor-pointer mb-1.5"
          >
            <span className="flex items-center space-x-2 truncate">
              <Sprout className="w-3.5 h-3.5 text-[#F0D496] shrink-0" />
              <span className="truncate">Encuentro 9 Ene • Inscripción</span>
            </span>
            <span className="text-[9px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-white/20 text-white shrink-0">
              Nuevo
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              resetFilters();
              if (closeMobile) closeMobile();
            }}
            className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
              selectedCategory === 'todos' && !selectedAuthorFilter
                ? 'bg-white/10 text-white'
                : 'text-neutral-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Compass className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Inicio • Todo el Catálogo</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setSelectedCategory(prev => (prev === 'favoritos' ? 'todos' : 'favoritos'));
              if (closeMobile) closeMobile();
            }}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
              selectedCategory === 'favoritos'
                ? 'bg-white/10 text-emerald-400'
                : 'text-neutral-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <span className="flex items-center space-x-3">
              <Heart
                className={`w-4 h-4 shrink-0 ${
                  selectedCategory === 'favoritos'
                    ? 'text-emerald-400 fill-emerald-400'
                    : 'text-neutral-400'
                }`}
              />
              <span>Tus Guardados</span>
            </span>
            <span className="text-[11px] font-mono text-neutral-400">
              {favoriteEpisodeIds.length}
            </span>
          </button>
        </div>
      </div>

      {/* Main Scrollable Library & Collapsible Dropdowns Card */}
      <div className="bg-[#121212] rounded-xl border border-white/[0.06] flex-1 flex flex-col min-h-0 overflow-hidden">
        {/* Library Header */}
        <div className="px-4 py-3.5 flex items-center justify-between border-b border-white/[0.06] shrink-0">
          <div className="flex items-center space-x-2 text-neutral-300 font-bold text-xs uppercase tracking-wider">
            <Library className="w-4 h-4 text-neutral-400" />
            <span>Explorar Temáticas</span>
          </div>
          <button
            type="button"
            onClick={() => setIsUploadModalOpen(true)}
            title="Subir nuevo video o podcast"
            className="p-1.5 rounded-full bg-white/5 hover:bg-white/15 text-neutral-300 hover:text-white transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Dropdown Menus */}
        <div className="flex-1 overflow-y-auto p-2.5 space-y-3 custom-scrollbar">
          {/* DROPDOWN 1: TEMÁTICAS ESPIRITUALES */}
          <div className="rounded-xl bg-white/[0.02] border border-white/[0.05] overflow-hidden">
            <button
              type="button"
              onClick={() => setIsThemesOpen(prev => !prev)}
              className="w-full px-3 py-2.5 flex items-center justify-between text-xs font-bold text-neutral-200 hover:bg-white/[0.04] transition-colors cursor-pointer"
            >
              <span className="flex items-center space-x-2">
                <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                <span>Temáticas del Canal</span>
              </span>
              {isThemesOpen ? (
                <ChevronDown className="w-4 h-4 text-neutral-400" />
              ) : (
                <ChevronRight className="w-4 h-4 text-neutral-400" />
              )}
            </button>

            {isThemesOpen && (
              <div className="px-1.5 pb-2 space-y-0.5">
                {(Object.keys(CATEGORY_META) as MediaCategory[]).map(catKey => {
                  const meta = CATEGORY_META[catKey];
                  const Icon = meta.icon;
                  const isSelected = selectedCategory === catKey;
                  const count = mediaEpisodes.filter(e => e.category === catKey).length;

                  return (
                    <button
                      key={catKey}
                      type="button"
                      onClick={() => {
                        setSelectedCategory(isSelected ? 'todos' : catKey);
                        if (closeMobile) closeMobile();
                      }}
                      className={`w-full text-left px-2.5 py-2 rounded-lg flex items-center justify-between gap-2 transition-all cursor-pointer group ${
                        isSelected
                          ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                          : 'text-neutral-300 hover:bg-white/[0.06] hover:text-white border border-transparent'
                      }`}
                    >
                      <div className="flex items-center space-x-2.5 min-w-0">
                        <div
                          className={`w-8 h-8 rounded-md bg-gradient-to-br ${meta.gradient} flex items-center justify-center shrink-0 border border-white/10`}
                        >
                          <Icon className="w-4 h-4 text-white" />
                        </div>
                        <div className="min-w-0">
                          <span className="text-xs font-semibold block truncate leading-tight">
                            {meta.label}
                          </span>
                          <span className="text-[10px] text-neutral-400 block truncate">
                            {meta.shortDesc}
                          </span>
                        </div>
                      </div>
                      <span className="text-[10px] font-mono text-neutral-400 shrink-0">
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* DROPDOWN 2: AUTORES Y VOCES */}
          <div className="rounded-xl bg-white/[0.02] border border-white/[0.05] overflow-hidden">
            <button
              type="button"
              onClick={() => setIsAuthorsOpen(prev => !prev)}
              className="w-full px-3 py-2.5 flex items-center justify-between text-xs font-bold text-neutral-200 hover:bg-white/[0.04] transition-colors cursor-pointer"
            >
              <span className="flex items-center space-x-2">
                <User className="w-3.5 h-3.5 text-amber-400" />
                <span>Voces y Autores</span>
              </span>
              {isAuthorsOpen ? (
                <ChevronDown className="w-4 h-4 text-neutral-400" />
              ) : (
                <ChevronRight className="w-4 h-4 text-neutral-400" />
              )}
            </button>

            {isAuthorsOpen && (
              <div className="px-1.5 pb-2 space-y-0.5">
                {uniqueAuthors.map(author => {
                  const isSelected = selectedAuthorFilter === author.name;
                  return (
                    <button
                      key={author.name}
                      type="button"
                      onClick={() => {
                        setSelectedAuthorFilter(isSelected ? null : author.name);
                        // Also preview first episode of this author on right panel
                        const firstEp = mediaEpisodes.find(e => e.author === author.name);
                        if (firstEp) setFocusedEpisodeId(firstEp.id);
                        if (closeMobile) closeMobile();
                      }}
                      className={`w-full text-left px-2.5 py-1.5 rounded-lg flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                          : 'text-neutral-300 hover:bg-white/[0.06] hover:text-white border border-transparent'
                      }`}
                    >
                      <div className="flex items-center space-x-2.5 min-w-0">
                        {author.avatar ? (
                          <img
                            src={author.avatar}
                            alt={author.name}
                            className="w-7 h-7 rounded-full object-cover border border-white/15 shrink-0"
                          />
                        ) : (
                          <div className="w-7 h-7 rounded-full bg-neutral-800 text-neutral-200 text-xs font-bold flex items-center justify-center shrink-0">
                            {author.name.charAt(0)}
                          </div>
                        )}
                        <div className="min-w-0">
                          <span className="text-xs font-medium block truncate">
                            {author.name}
                          </span>
                          <span className="text-[10px] text-neutral-500 block truncate">
                            {author.role}
                          </span>
                        </div>
                      </div>
                      <span className="text-[10px] font-mono text-neutral-500 shrink-0">
                        {author.count}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* DROPDOWN 3: ESPACIOS SECUNDARIOS DEL PROSEMINARIO */}
          <div className="rounded-xl bg-white/[0.02] border border-white/[0.05] overflow-hidden">
            <button
              type="button"
              onClick={() => setIsCommunitySpacesOpen(prev => !prev)}
              className="w-full px-3 py-2.5 flex items-center justify-between text-xs font-semibold text-neutral-400 hover:text-neutral-200 hover:bg-white/[0.04] transition-colors cursor-pointer"
            >
              <span className="flex items-center space-x-2">
                <LayoutGrid className="w-3.5 h-3.5 text-neutral-400" />
                <span>Proseminario (Secundario)</span>
              </span>
              {isCommunitySpacesOpen ? (
                <ChevronDown className="w-4 h-4 text-neutral-500" />
              ) : (
                <ChevronRight className="w-4 h-4 text-neutral-500" />
              )}
            </button>

            {isCommunitySpacesOpen && (
              <div className="px-1.5 pb-2 space-y-0.5">
                {secondaryCommunityLinks.map(item => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        if (item.id === 'encuentro_evento') {
                          setViewMode('event');
                        } else if (item.id === 'campana_landing') {
                          setViewMode('landing');
                        } else {
                          setActiveTab(item.id);
                        }
                        if (closeMobile) closeMobile();
                      }}
                      className="w-full text-left px-2.5 py-1.5 rounded-lg flex items-center space-x-2.5 text-xs text-neutral-400 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
                    >
                      <Icon className="w-3.5 h-3.5 text-neutral-500 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  /* ---------------- RIGHT SIDEBAR CONTENT (SPOTIFY NOW PLAYING & AUTHOR BIO/ACTIVITY) ---------------- */
  const renderRightSidebarContent = (closeMobile?: () => void) => {
    if (!activeDetailEpisode) return null;
    const isPlayingThis =
      currentEpisode?.id === activeDetailEpisode.id && isPlayingMedia;
    const isFav = favoriteEpisodeIds.includes(activeDetailEpisode.id);
    const catMeta = CATEGORY_META[activeDetailEpisode.category];

    return (
      <div className="bg-[#121212] rounded-xl border border-white/[0.06] h-full flex flex-col overflow-hidden select-none">
        {/* Right Panel Top Bar */}
        <div className="px-4 py-3.5 flex items-center justify-between border-b border-white/[0.06] shrink-0">
          <div className="flex items-center space-x-2 min-w-0">
            <span className={`w-2 h-2 rounded-full ${catMeta.dotColor} animate-pulse shrink-0`} />
            <span className="text-xs font-bold text-white truncate">
              {catMeta.label}
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              if (closeMobile) closeMobile();
              else setIsRightPanelVisible(false);
            }}
            title="Ocultar panel derecho"
            className="p-1 rounded-lg text-neutral-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            {closeMobile ? <X className="w-4 h-4" /> : <PanelRightClose className="w-4 h-4" />}
          </button>
        </div>

        {/* Scrollable Details Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-5 custom-scrollbar">
          {/* 1. Large Episode Artwork & Title */}
          <div className="space-y-3">
            <div
              onClick={() => handleSelectAndPlay(activeDetailEpisode)}
              className="relative aspect-square w-full rounded-xl overflow-hidden bg-neutral-900 border border-white/10 shadow-xl cursor-pointer group"
            >
              <img
                src={activeDetailEpisode.coverImage}
                alt={activeDetailEpisode.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-black/25 group-hover:bg-black/40 transition-colors flex items-center justify-center">
                <div className="w-12 h-12 rounded-full bg-emerald-500 text-black flex items-center justify-center shadow-2xl opacity-95 group-hover:scale-110 transition-transform">
                  {isPlayingThis ? (
                    <Pause className="w-5 h-5 fill-black" />
                  ) : (
                    <Play className="w-5 h-5 fill-black ml-0.5" />
                  )}
                </div>
              </div>
              <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-black/75 backdrop-blur-md text-[10px] font-bold uppercase text-white border border-white/15">
                {activeDetailEpisode.format === 'video' ? 'Video' : 'Podcast'} •{' '}
                {activeDetailEpisode.durationLabel}
              </span>
            </div>

            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <h3 className="font-bold text-base text-white leading-snug">
                  {activeDetailEpisode.title}
                </h3>
                <p className="text-xs text-neutral-400 mt-0.5">
                  {activeDetailEpisode.author}
                </p>
              </div>
              <button
                type="button"
                onClick={() => toggleFavoriteEpisode(activeDetailEpisode.id)}
                className="p-1.5 rounded-full hover:bg-white/10 transition-colors shrink-0 cursor-pointer"
                title={isFav ? 'Quitar de guardados' : 'Guardar episodio'}
              >
                <Heart
                  className={`w-5 h-5 ${
                    isFav
                      ? 'text-emerald-400 fill-emerald-400'
                      : 'text-neutral-400 hover:text-white'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* 2. SPOTIFY "ABOUT THE ARTIST / AUTHOR" CARD */}
          <div className="rounded-xl bg-[#1a1a1a] border border-white/[0.07] overflow-hidden">
            <div className="px-4 pt-3.5 pb-2 flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-300">
                Sobre el Autor
              </span>
              <span className="text-[10px] text-amber-300 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-full font-semibold">
                Voz del Canal
              </span>
            </div>

            <div className="px-4 pb-4 space-y-3">
              <div className="flex items-center space-x-3">
                {activeDetailEpisode.authorAvatar ? (
                  <img
                    src={activeDetailEpisode.authorAvatar}
                    alt={activeDetailEpisode.author}
                    className="w-12 h-12 rounded-full object-cover border-2 border-amber-400/40 shrink-0"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-amber-700 to-stone-800 text-white font-serif font-bold text-lg flex items-center justify-center shrink-0">
                    {activeDetailEpisode.author.charAt(0)}
                  </div>
                )}
                <div className="min-w-0">
                  <h4 className="font-bold text-sm text-white truncate">
                    {activeDetailEpisode.author}
                  </h4>
                  <span className="text-[11px] text-amber-300/90 block truncate">
                    {activeDetailEpisode.authorRole}
                  </span>
                </div>
              </div>

              <p className="text-xs text-neutral-300 leading-relaxed">
                {activeDetailEpisode.authorBio ||
                  'Integrante del espacio Aquí y Ahora dedicado a vincular la profundidad espiritual con las tareas de la vida cotidiana.'}
              </p>

              <button
                type="button"
                onClick={() => {
                  setSelectedAuthorFilter(prev =>
                    prev === activeDetailEpisode.author ? null : activeDetailEpisode.author
                  );
                }}
                className={`w-full py-1.5 px-3 rounded-full text-[11px] font-bold border transition-colors cursor-pointer ${
                  selectedAuthorFilter === activeDetailEpisode.author
                    ? 'bg-amber-400 text-black border-amber-400'
                    : 'bg-transparent hover:bg-white/10 text-white border-white/25'
                }`}
              >
                {selectedAuthorFilter === activeDetailEpisode.author
                  ? 'Mostrando todos sus episodios'
                  : `Ver todo de ${activeDetailEpisode.author}`}
              </button>
            </div>
          </div>

          {/* 3. WHAT IS BEING DONE RIGHT NOW ("QUÉ SE ESTÁ HACIENDO") */}
          <div className="rounded-xl bg-gradient-to-br from-[#19231c] to-[#151a17] border border-emerald-500/25 p-4 space-y-2.5">
            <div className="flex items-center space-x-2 text-emerald-300 text-[11px] font-bold uppercase tracking-wider">
              <Activity className="w-3.5 h-3.5 animate-pulse" />
              <span>Qué se está haciendo ahora</span>
            </div>
            <p className="text-xs text-neutral-200 leading-relaxed">
              {activeDetailEpisode.currentProjectOrActivity ||
                'Produciendo nuevos episodios sobre presencia espiritual en la vida diaria y preparando la inmersión comunitaria en Granja Épicos.'}
            </p>

            {activeDetailEpisode.dailyPracticePrompt && (
              <div className="pt-2.5 mt-2 border-t border-emerald-500/20 space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300 flex items-center space-x-1">
                  <Sparkles className="w-3 h-3" />
                  <span>Práctica propuesta para hoy:</span>
                </span>
                <p className="text-xs text-emerald-100/90 italic font-serif leading-relaxed">
                  «{activeDetailEpisode.dailyPracticePrompt}»
                </p>
              </div>
            )}
          </div>

          {/* 4. EPISODE NOTES / SYNOPSIS */}
          <div className="rounded-xl bg-[#1a1a1a] border border-white/[0.07] p-4 space-y-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-300 flex items-center space-x-1.5">
              <BookOpen className="w-3.5 h-3.5 text-amber-400" />
              <span>Sobre lo que trata este episodio</span>
            </span>
            <p className="text-xs text-neutral-400 leading-relaxed">
              {activeDetailEpisode.description}
            </p>
            {activeDetailEpisode.transcriptOrNotes && (
              <p className="text-xs text-neutral-300 leading-relaxed whitespace-pre-line pt-2 border-t border-white/[0.06] font-serif">
                {activeDetailEpisode.transcriptOrNotes}
              </p>
            )}
          </div>

          {/* 5. MORE FROM AUTHOR / NEXT IN QUEUE */}
          <div className="rounded-xl bg-[#1a1a1a] border border-white/[0.07] p-3.5 space-y-2.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-300 flex items-center space-x-1.5">
              <ListVideo className="w-3.5 h-3.5 text-emerald-400" />
              <span>
                {moreFromSameAuthor.length > 0
                  ? `Más de ${activeDetailEpisode.author}`
                  : 'Sigue en esta temática'}
              </span>
            </span>

            <div className="space-y-1.5">
              {(moreFromSameAuthor.length > 0 ? moreFromSameAuthor : relatedInTheme).map(item => (
                <div
                  key={item.id}
                  onClick={() => handleSelectAndPlay(item)}
                  className="flex items-center space-x-2.5 p-1.5 rounded-lg hover:bg-white/[0.07] cursor-pointer transition-colors group"
                >
                  <img
                    src={item.coverImage}
                    alt={item.title}
                    className="w-10 h-10 rounded-md object-cover shrink-0 border border-white/10"
                  />
                  <div className="min-w-0 flex-1">
                    <h5 className="text-xs font-semibold text-white truncate group-hover:text-emerald-300">
                      {item.title}
                    </h5>
                    <span className="text-[10px] text-neutral-400 block truncate">
                      {item.author} • {item.durationLabel}
                    </span>
                  </div>
                  <Play className="w-3.5 h-3.5 text-neutral-400 group-hover:text-white shrink-0" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div
      className={`bg-black text-white w-full ${
        currentEpisode ? 'h-[calc(100vh-5rem)]' : 'h-screen'
      } flex flex-col overflow-hidden`}
    >
      {/* 3-PANE SPOTIFY DESKTOP GRID */}
      <div className="flex-1 flex gap-2 p-2 min-h-0 overflow-hidden">
        {/* 1. LEFT SIDEBAR (Desktop) */}
        <aside className="hidden lg:block w-72 xl:w-80 shrink-0 h-full">
          {renderLeftSidebarContent()}
        </aside>

        {/* 2. CENTER MAIN STREAMING PANE */}
        <main className="flex-1 bg-[#121212] rounded-xl border border-white/[0.06] h-full overflow-y-auto custom-scrollbar flex flex-col">
          {/* Sticky Top Bar inside Center Pane (Spotify style) */}
          <div className="sticky top-0 z-20 px-4 sm:px-6 py-3 bg-[#121212]/90 backdrop-blur-md border-b border-white/[0.05] flex items-center justify-between gap-2.5">
            <div className="flex items-center space-x-2 flex-1 max-w-md">
              {/* Mobile Left Drawer Toggle */}
              <button
                type="button"
                onClick={() => setIsMobileLeftDrawerOpen(true)}
                className="lg:hidden p-2 rounded-full bg-white/10 text-white hover:bg-white/15 cursor-pointer shrink-0"
                title="Abrir menú de temáticas"
              >
                <PanelLeftOpen className="w-4 h-4" />
              </button>

              {/* Spotify Pill Search Bar */}
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-2.5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="¿Qué quieres escuchar o contemplar hoy?"
                  className="w-full pl-10 pr-8 py-2 bg-[#242424] hover:bg-[#2a2a2a] focus:bg-[#2a2a2a] border border-transparent focus:border-white/25 rounded-full text-xs sm:text-sm text-white placeholder:text-neutral-400 focus:outline-none transition-all"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-2.5 text-neutral-400 hover:text-white cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Format Filter Chips & Right Actions */}
            <div className="flex items-center space-x-2 shrink-0">
              <div className="hidden md:flex items-center space-x-1.5">
                <button
                  type="button"
                  onClick={() => setSelectedFormat('todos')}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                    selectedFormat === 'todos'
                      ? 'bg-white text-black'
                      : 'bg-white/10 text-white hover:bg-white/15'
                  }`}
                >
                  Todo
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setSelectedFormat(prev => (prev === 'video' ? 'todos' : 'video'))
                  }
                  className={`px-3 py-1.5 rounded-full text-xs font-bold flex items-center space-x-1 transition-colors cursor-pointer ${
                    selectedFormat === 'video'
                      ? 'bg-emerald-500 text-black'
                      : 'bg-white/10 text-white hover:bg-white/15'
                  }`}
                >
                  <Video className="w-3.5 h-3.5" />
                  <span>Videos</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setSelectedFormat(prev => (prev === 'audio' ? 'todos' : 'audio'))
                  }
                  className={`px-3 py-1.5 rounded-full text-xs font-bold flex items-center space-x-1 transition-colors cursor-pointer ${
                    selectedFormat === 'audio'
                      ? 'bg-amber-400 text-black'
                      : 'bg-white/10 text-white hover:bg-white/15'
                  }`}
                >
                  <Headphones className="w-3.5 h-3.5" />
                  <span>Podcasts</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => setIsUploadModalOpen(true)}
                className="px-3.5 py-1.5 rounded-full bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs flex items-center space-x-1 shadow-md transition-transform hover:scale-105 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                <span className="hidden sm:inline">Subir</span>
              </button>

              <button
                type="button"
                onClick={() => setIsSearchModalOpen(true)}
                title="Buscador global del portal (Ctrl+K)"
                className="hidden sm:flex p-2 rounded-full bg-white/10 hover:bg-white/15 text-neutral-300 hover:text-white cursor-pointer"
              >
                <Compass className="w-4 h-4" />
              </button>

              {/* Profile Badge */}
              <button
                type="button"
                onClick={() => setIsAuthModalOpen(true)}
                title={`Sesión activa: ${activeUser.name}`}
                className="w-8 h-8 rounded-full bg-neutral-800 border border-white/15 flex items-center justify-center text-xs font-bold text-amber-300 hover:border-amber-400 transition-colors cursor-pointer overflow-hidden"
              >
                {activeUser.avatar ? (
                  <img
                    src={activeUser.avatar}
                    alt={activeUser.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  activeUser.name.charAt(0).toUpperCase()
                )}
              </button>

              {/* Toggle Right Panel Button */}
              <button
                type="button"
                onClick={() => {
                  if (window.innerWidth < 1280) {
                    setIsMobileRightDrawerOpen(true);
                  } else {
                    setIsRightPanelVisible(prev => !prev);
                  }
                }}
                title="Ver información del autor y actividad actual"
                className={`p-2 rounded-full transition-colors cursor-pointer ${
                  isRightPanelVisible
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                    : 'bg-white/10 text-neutral-300 hover:text-white'
                }`}
              >
                <PanelRightOpen className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Center Hero Banner (Dynamic according to selected theme or featured) */}
          <div className={`px-5 sm:px-8 pt-6 pb-6 bg-gradient-to-b ${centerHeaderGradient}`}>
            {selectedCategory === 'todos' && !selectedAuthorFilter ? (
              <div className="space-y-5">
                <div className="space-y-1.5">
                  <span className="text-[11px] font-bold uppercase tracking-widest text-emerald-400">
                    Plataforma Audiovisual • Comunidad de Cristianos
                  </span>
                  <h2 className="text-2xl sm:text-4xl font-bold font-serif-sacred text-white tracking-tight">
                    Aquí y Ahora: Videos & Podcasts
                  </h2>
                  <p className="text-xs sm:text-sm text-neutral-300 max-w-2xl leading-relaxed">
                    Contenidos especializados sobre conexión espiritual y vida cotidiana. Selecciona una temática a la izquierda, reproduce en el centro y conoce a cada autor y lo que estamos haciendo a la derecha.
                  </p>
                </div>

                {/* Spotify 6-Tile Quick-Jump Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2.5">
                  {mediaEpisodes.slice(0, 6).map(ep => {
                    const isPlayingThis = currentEpisode?.id === ep.id && isPlayingMedia;
                    return (
                      <div
                        key={ep.id}
                        onClick={() => handleSelectAndPlay(ep)}
                        className="group bg-white/[0.07] hover:bg-white/[0.16] rounded-lg overflow-hidden flex items-center justify-between pr-3 transition-all cursor-pointer border border-white/[0.04]"
                      >
                        <div className="flex items-center space-x-3 min-w-0">
                          <img
                            src={ep.coverImage}
                            alt={ep.title}
                            className="w-14 h-14 object-cover shrink-0 shadow-md"
                          />
                          <div className="min-w-0 py-1">
                            <span className="text-xs font-bold text-white line-clamp-2 leading-snug">
                              {ep.title}
                            </span>
                          </div>
                        </div>
                        <div
                          className={`w-9 h-9 rounded-full bg-emerald-500 text-black flex items-center justify-center shadow-lg shrink-0 ml-2 transition-all ${
                            isPlayingThis
                              ? 'opacity-100 scale-100'
                              : 'opacity-0 group-hover:opacity-100 translate-y-1 group-hover:translate-y-0'
                          }`}
                        >
                          {isPlayingThis ? (
                            <Pause className="w-4 h-4 fill-black" />
                          ) : (
                            <Play className="w-4 h-4 fill-black ml-0.5" />
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              /* Active Theme or Author Header */
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div className="space-y-1.5">
                  <span className="text-[11px] font-bold uppercase tracking-widest text-emerald-300">
                    {selectedAuthorFilter
                      ? 'Perfil de Autor'
                      : selectedCategory === 'favoritos'
                        ? 'Tu Colección Personal'
                        : 'Temática Especializada'}
                  </span>
                  <h2 className="text-2xl sm:text-4xl font-bold font-serif-sacred text-white">
                    {selectedAuthorFilter
                      ? selectedAuthorFilter
                      : selectedCategory === 'favoritos'
                        ? 'Tus Episodios Guardados'
                        : selectedCategory !== 'todos'
                          ? CATEGORY_META[selectedCategory].label
                          : 'Aquí y Ahora'}
                  </h2>
                  <p className="text-xs sm:text-sm text-neutral-300">
                    {selectedAuthorFilter
                      ? `Todos los contenidos publicados por ${selectedAuthorFilter}`
                      : selectedCategory === 'favoritos'
                        ? 'Videos y meditaciones que guardaste para volver a practicar'
                        : selectedCategory !== 'todos'
                          ? CATEGORY_META[selectedCategory].shortDesc
                          : 'Todo el catálogo audiovisual'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="px-4 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-xs font-bold text-white self-start sm:self-auto cursor-pointer"
                >
                  Mostrar todo
                </button>
              </div>
            )}
          </div>

          {/* Center Body: Cards Shelf + Full Tracklist */}
          <div className="px-4 sm:px-8 pb-10 space-y-8 flex-1">
            {/* Shelf 1: Visual Episode Cards ("Destacados para tu día") */}
            {filteredEpisodes.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-base sm:text-lg font-bold text-white">
                    {selectedCategory === 'todos' && !selectedAuthorFilter
                      ? 'Videos y Podcasts para Hoy'
                      : `Episodios (${filteredEpisodes.length})`}
                  </h3>
                  <span className="text-[11px] text-neutral-400">
                    Clic en un episodio para reproducir y ver su autor a la derecha
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {filteredEpisodes.slice(0, 3).map(ep => {
                    const isCurrent = currentEpisode?.id === ep.id;
                    const isPlayingThis = isCurrent && isPlayingMedia;
                    const isFocused = activeDetailEpisode?.id === ep.id;

                    return (
                      <div
                        key={ep.id}
                        onClick={() => handleInspectEpisode(ep)}
                        className={`p-3.5 rounded-xl transition-all cursor-pointer group flex flex-col justify-between space-y-3 border ${
                          isFocused
                            ? 'bg-[#242424] border-emerald-500/40'
                            : 'bg-[#181818] hover:bg-[#242424] border-white/[0.04]'
                        }`}
                      >
                        <div className="space-y-3">
                          <div className="relative aspect-video sm:aspect-square rounded-lg overflow-hidden bg-neutral-900 shadow-md">
                            <img
                              src={ep.coverImage}
                              alt={ep.title}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                            <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-black/75 backdrop-blur-xs text-[10px] font-bold uppercase text-white flex items-center space-x-1">
                              {ep.format === 'video' ? (
                                <>
                                  <Video className="w-3 h-3 text-emerald-400" />
                                  <span>Video</span>
                                </>
                              ) : (
                                <>
                                  <Headphones className="w-3 h-3 text-amber-300" />
                                  <span>Podcast</span>
                                </>
                              )}
                            </span>

                            <button
                              type="button"
                              onClick={e => {
                                e.stopPropagation();
                                handleSelectAndPlay(ep);
                              }}
                              title={isPlayingThis ? 'Pausar' : 'Reproducir'}
                              className="absolute bottom-2.5 right-2.5 w-11 h-11 rounded-full bg-emerald-500 hover:bg-emerald-400 text-black flex items-center justify-center shadow-xl transition-all hover:scale-105 cursor-pointer"
                            >
                              {isPlayingThis ? (
                                <Pause className="w-5 h-5 fill-black" />
                              ) : (
                                <Play className="w-5 h-5 fill-black ml-0.5" />
                              )}
                            </button>
                          </div>

                          <div>
                            <h4
                              className={`font-bold text-sm line-clamp-1 ${
                                isCurrent ? 'text-emerald-400' : 'text-white'
                              }`}
                            >
                              {ep.title}
                            </h4>
                            <p className="text-xs text-neutral-400 line-clamp-2 mt-1 leading-relaxed">
                              {ep.subtitle}
                            </p>
                          </div>
                        </div>

                        <div className="pt-2 border-t border-white/[0.06] flex items-center justify-between text-[11px] text-neutral-400">
                          <span className="truncate pr-2 font-medium text-neutral-300">
                            {ep.author}
                          </span>
                          <span className="font-mono shrink-0">{ep.durationLabel}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Shelf 2: Complete Spotify Tracklist Table */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-white">Lista Completa de Contenidos</h3>
                <span className="text-xs text-neutral-400 font-mono">
                  {filteredEpisodes.length} episodios
                </span>
              </div>

              <div className="hidden sm:grid grid-cols-12 gap-4 px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-neutral-400 border-b border-white/10">
                <div className="col-span-6"># • Título & Autor</div>
                <div className="col-span-4">Temática</div>
                <div className="col-span-2 text-right flex items-center justify-end space-x-1">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Duración</span>
                </div>
              </div>

              {filteredEpisodes.length === 0 ? (
                <div className="text-center py-12 space-y-3 bg-white/[0.02] rounded-xl border border-white/[0.05]">
                  <p className="text-sm text-neutral-400">
                    No encontramos contenidos con ese criterio.
                  </p>
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="px-4 py-2 rounded-full bg-white text-black text-xs font-bold cursor-pointer"
                  >
                    Ver todo el catálogo
                  </button>
                </div>
              ) : (
                <div className="space-y-1">
                  {filteredEpisodes.map((ep, idx) => {
                    const isCurrent = currentEpisode?.id === ep.id;
                    const isPlayingThis = isCurrent && isPlayingMedia;
                    const isFocused = activeDetailEpisode?.id === ep.id;
                    const isFav = favoriteEpisodeIds.includes(ep.id);
                    const catMeta = CATEGORY_META[ep.category];

                    return (
                      <div
                        key={ep.id}
                        onClick={() => handleInspectEpisode(ep)}
                        onDoubleClick={() => handleSelectAndPlay(ep)}
                        className={`group grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-4 items-center px-3 py-2.5 rounded-lg transition-colors cursor-pointer ${
                          isFocused
                            ? 'bg-white/[0.12]'
                            : 'hover:bg-white/[0.07]'
                        }`}
                      >
                        {/* Col 1-6 */}
                        <div className="sm:col-span-6 flex items-center space-x-3 min-w-0">
                          <button
                            type="button"
                            onClick={e => {
                              e.stopPropagation();
                              handleSelectAndPlay(ep);
                            }}
                            className="w-7 h-7 flex items-center justify-center shrink-0 text-neutral-400 group-hover:text-white cursor-pointer"
                          >
                            {isPlayingThis ? (
                              <Pause className="w-4 h-4 text-emerald-400 fill-emerald-400" />
                            ) : (
                              <>
                                <span
                                  className={`text-xs font-mono group-hover:hidden ${
                                    isCurrent ? 'text-emerald-400 font-bold' : ''
                                  }`}
                                >
                                  {idx + 1}
                                </span>
                                <Play className="w-4 h-4 hidden group-hover:block fill-white text-white" />
                              </>
                            )}
                          </button>

                          <img
                            src={ep.coverImage}
                            alt={ep.title}
                            className="w-10 h-10 rounded object-cover shrink-0 border border-white/10"
                          />

                          <div className="min-w-0 flex-1">
                            <p
                              className={`text-xs sm:text-sm font-semibold truncate ${
                                isCurrent ? 'text-emerald-400' : 'text-white'
                              }`}
                            >
                              {ep.title}
                            </p>
                            <div className="flex items-center space-x-1.5 text-[11px] text-neutral-400 truncate">
                              <span className="px-1.5 py-0.2 rounded bg-white/10 text-[9px] font-bold uppercase text-neutral-200">
                                {ep.format === 'video' ? 'Video' : 'Podcast'}
                              </span>
                              <span className="truncate">{ep.author}</span>
                            </div>
                          </div>
                        </div>

                        {/* Col 7-10: Theme */}
                        <div className="sm:col-span-4 hidden sm:flex items-center">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${catMeta.badgeClass}`}
                          >
                            {catMeta.label}
                          </span>
                        </div>

                        {/* Col 11-12: Like & Duration */}
                        <div className="sm:col-span-2 flex items-center justify-end space-x-3">
                          <button
                            type="button"
                            onClick={e => {
                              e.stopPropagation();
                              toggleFavoriteEpisode(ep.id);
                            }}
                            className="text-neutral-400 hover:text-white cursor-pointer"
                          >
                            <Heart
                              className={`w-4 h-4 ${
                                isFav
                                  ? 'text-emerald-400 fill-emerald-400'
                                  : 'opacity-0 group-hover:opacity-100'
                              }`}
                            />
                          </button>
                          <span className="text-xs font-mono text-neutral-400 w-10 text-right">
                            {ep.durationLabel}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </main>

        {/* 3. RIGHT SIDEBAR (Desktop: Author & Current Activity) */}
        {isRightPanelVisible && (
          <aside className="hidden xl:block w-80 2xl:w-96 shrink-0 h-full">
            {renderRightSidebarContent()}
          </aside>
        )}
      </div>

      {/* MOBILE / TABLET LEFT DRAWER (Themes & Dropdowns) */}
      {isMobileLeftDrawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-xs"
            onClick={() => setIsMobileLeftDrawerOpen(false)}
          />
          <div className="relative z-10 w-80 max-w-[86vw] bg-black h-full p-2 shadow-2xl flex flex-col">
            <div className="flex justify-end pb-1">
              <button
                type="button"
                onClick={() => setIsMobileLeftDrawerOpen(false)}
                className="p-1.5 rounded-full bg-white/10 text-white"
              >
                <PanelLeftClose className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 min-h-0">
              {renderLeftSidebarContent(() => setIsMobileLeftDrawerOpen(false))}
            </div>
          </div>
        </div>
      )}

      {/* MOBILE / TABLET RIGHT DRAWER (Author & Current Activity) */}
      {isMobileRightDrawerOpen && (
        <div className="fixed inset-0 z-50 xl:hidden flex justify-end">
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-xs"
            onClick={() => setIsMobileRightDrawerOpen(false)}
          />
          <div className="relative z-10 w-88 max-w-[90vw] bg-black h-full p-2 shadow-2xl">
            {renderRightSidebarContent(() => setIsMobileRightDrawerOpen(false))}
          </div>
        </div>
      )}

      {/* Auth Modal */}
      <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />

      {/* Upload Episode Modal */}
      <Modal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        title="Subir Contenido a Aquí y Ahora"
        subtitle="Publica un video o podcast junto con los datos del autor y lo que se está haciendo"
        maxWidth="2xl"
      >
        <form onSubmit={handlePublishEpisode} className="space-y-4">
          <div className="grid grid-cols-2 gap-2 bg-stone-100 p-1 rounded-xl border border-stone-200">
            <button
              type="button"
              onClick={() => setNewFormat('video')}
              className={`py-2 rounded-lg text-xs font-bold flex items-center justify-center space-x-1.5 transition-all cursor-pointer ${
                newFormat === 'video'
                  ? 'bg-white text-stone-900 shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <Video className="w-4 h-4 text-emerald-700" />
              <span>Episodio de Video</span>
            </button>
            <button
              type="button"
              onClick={() => setNewFormat('audio')}
              className={`py-2 rounded-lg text-xs font-bold flex items-center justify-center space-x-1.5 transition-all cursor-pointer ${
                newFormat === 'audio'
                  ? 'bg-white text-stone-900 shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <Headphones className="w-4 h-4 text-amber-700" />
              <span>Podcast / Meditación</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Título del Episodio *
              </label>
              <input
                type="text"
                required
                value={newTitle}
                onChange={e => setNewTitle(e.target.value)}
                placeholder="Ej: La presencia espiritual en medio del trabajo diario"
                className="w-full px-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs sm:text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Subtítulo breve
              </label>
              <input
                type="text"
                value={newSubtitle}
                onChange={e => setNewSubtitle(e.target.value)}
                placeholder="Ej: Reflexión práctica para transformar la rutina cotidiana"
                className="w-full px-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs sm:text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Autor / Voz
              </label>
              <input
                type="text"
                value={newAuthor}
                onChange={e => setNewAuthor(e.target.value)}
                className="w-full px-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs sm:text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Rol del Autor
              </label>
              <input
                type="text"
                value={newAuthorRole}
                onChange={e => setNewAuthorRole(e.target.value)}
                className="w-full px-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs sm:text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Sobre el Autor (se muestra en el panel derecho)
              </label>
              <input
                type="text"
                value={newAuthorBio}
                onChange={e => setNewAuthorBio(e.target.value)}
                placeholder="Breve reseña de quién comparte este episodio..."
                className="w-full px-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs sm:text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-emerald-800 mb-1">
                ¿Qué está haciendo ahora el autor / proyecto? (Panel derecho)
              </label>
              <input
                type="text"
                value={newCurrentActivity}
                onChange={e => setNewCurrentActivity(e.target.value)}
                placeholder="Ej: Coordinando el taller semanal de lectura y preparando el encuentro..."
                className="w-full px-3.5 py-2 bg-emerald-50/50 border border-emerald-200 rounded-xl text-xs sm:text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Temática del Canal
              </label>
              <select
                value={newCategory}
                onChange={e => setNewCategory(e.target.value as MediaCategory)}
                className="w-full px-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs sm:text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
              >
                <option value="vida_cotidiana">Lo Sagrado en lo Cotidiano</option>
                <option value="meditacion_ritmo">Meditación & Ritmo Diario</option>
                <option value="tierra_comunidad">Tierra & Comunidad</option>
                <option value="evangelio_vivo">Evangelio Vivo</option>
                <option value="conversaciones">Conversaciones del Camino</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Duración estimada (MM:SS)
              </label>
              <input
                type="text"
                value={newDurationLabel}
                onChange={e => setNewDurationLabel(e.target.value)}
                placeholder="06:30"
                className="w-full px-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs sm:text-sm text-stone-900 font-mono focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                {newFormat === 'video'
                  ? 'Enlace del Video (MP4 directo, YouTube o Google Drive) *'
                  : 'Enlace de Audio MP3 (o déjalo vacío para usar armonía sonora meditativa)'}
              </label>
              <input
                type="text"
                required={newFormat === 'video'}
                value={newMediaUrl}
                onChange={e => setNewMediaUrl(e.target.value)}
                placeholder={
                  newFormat === 'video'
                    ? 'https://drive.google.com/file/d/... o https://youtu.be/... o URL .mp4'
                    : 'https://.../episodio.mp3 (opcional)'
                }
                className="w-full px-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs sm:text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            {newFormat === 'audio' && !newMediaUrl.trim() && (
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Armonía Sonora Meditativa de Acompañamiento
                </label>
                <select
                  value={newAmbientPreset}
                  onChange={e =>
                    setNewAmbientPreset(
                      e.target.value as 'amanecer' | 'campana_altar' | 'tierra_viva' | 'retrospectiva'
                    )
                  }
                  className="w-full px-3.5 py-2 bg-amber-50/60 border border-amber-200 rounded-xl text-xs sm:text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
                >
                  <option value="amanecer">Luz de Amanecer (Cálido y sereno)</option>
                  <option value="campana_altar">Resonancia de Capilla (Campana suave)</option>
                  <option value="tierra_viva">Tierra Viva (Profundo y enraizado)</option>
                  <option value="retrospectiva">Quietud Nocturna (Retrospectiva del día)</option>
                </select>
              </div>
            )}

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Imagen de Portada (URL opcional)
              </label>
              <input
                type="text"
                value={newCoverImage}
                onChange={e => setNewCoverImage(e.target.value)}
                placeholder="https://..."
                className="w-full px-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs sm:text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Descripción del episodio
              </label>
              <textarea
                rows={2}
                value={newDescription}
                onChange={e => setNewDescription(e.target.value)}
                placeholder="¿Sobre qué profundiza este episodio?"
                className="w-full p-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs sm:text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Práctica concreta para hoy (Opcional)
              </label>
              <input
                type="text"
                value={newPracticePrompt}
                onChange={e => setNewPracticePrompt(e.target.value)}
                placeholder="Ej: Dedica 3 respiraciones conscientes antes de iniciar tu jornada..."
                className="w-full px-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs sm:text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Notas o texto guía (Opcional)
              </label>
              <textarea
                rows={2}
                value={newNotes}
                onChange={e => setNewNotes(e.target.value)}
                className="w-full p-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs sm:text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
          </div>

          <div className="pt-2 flex items-center justify-end gap-2.5 border-t border-stone-100">
            <button
              type="button"
              onClick={() => setIsUploadModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-stone-200 text-xs font-semibold text-stone-600 hover:bg-stone-50 cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold flex items-center space-x-1.5 shadow-sm cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Publicar Episodio</span>
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
