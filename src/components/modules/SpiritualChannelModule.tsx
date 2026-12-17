import React, { useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { MediaCategory, MediaEpisode, MediaFormat } from '../../types';
import { Modal } from '../common/Modal';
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
  ListMusic,
  BookOpen,
  Sun,
  Sprout,
  Flame,
  MessageCircle,
  Check,
  MapPin,
  HeartHandshake,
  CalendarDays,
  GraduationCap,
  ArrowRight
} from 'lucide-react';

const CATEGORY_META: Record<
  MediaCategory,
  { label: string; badgeClass: string; icon: React.ComponentType<{ className?: string }> }
> = {
  vida_cotidiana: {
    label: 'Lo Sagrado en lo Cotidiano',
    badgeClass: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
    icon: Sun
  },
  meditacion_ritmo: {
    label: 'Meditación & Ritmo Diario',
    badgeClass: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30',
    icon: Sparkles
  },
  evangelio_vivo: {
    label: 'Evangelio Vivo',
    badgeClass: 'bg-rose-500/20 text-rose-300 border-rose-500/30',
    icon: Flame
  },
  tierra_comunidad: {
    label: 'Tierra & Comunidad',
    badgeClass: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
    icon: Sprout
  },
  conversaciones: {
    label: 'Conversaciones del Camino',
    badgeClass: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30',
    icon: MessageCircle
  }
};

export const SpiritualChannelModule: React.FC = () => {
  const {
    mediaEpisodes,
    mediaPlaylists,
    favoriteEpisodeIds,
    currentEpisode,
    isPlayingMedia,
    playEpisode,
    toggleFavoriteEpisode,
    addMediaEpisode,
    setActiveTab,
    setViewMode,
    immersionTrip,
    fundraiser,
    classes,
    activeUser
  } = useApp();

  const [selectedCategory, setSelectedCategory] = useState<MediaCategory | 'todos' | 'favoritos'>('todos');
  const [selectedFormat, setSelectedFormat] = useState<MediaFormat | 'todos'>('todos');
  const [searchQuery, setSearchQuery] = useState('');
  const [inspectedEpisode, setInspectedEpisode] = useState<MediaEpisode | null>(null);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

  // Upload form state
  const [newTitle, setNewTitle] = useState('');
  const [newSubtitle, setNewSubtitle] = useState('');
  const [newAuthor, setNewAuthor] = useState(activeUser.name || 'Equipo del Proseminario');
  const [newAuthorRole, setNewAuthorRole] = useState(
    activeUser.role === 'sacerdote' ? 'Sacerdote del Proseminario' : 'Integrante del Proseminario'
  );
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

  const featuredEpisode = useMemo(() => {
    if (currentEpisode) return currentEpisode;
    return mediaEpisodes.find(e => e.featured) || mediaEpisodes[0];
  }, [currentEpisode, mediaEpisodes]);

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
  }, [mediaEpisodes, selectedCategory, selectedFormat, searchQuery, favoriteEpisodeIds]);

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
      tags: [CATEGORY_META[newCategory].label, newFormat === 'video' ? 'Video' : 'Audio']
    });

    setNewTitle('');
    setNewSubtitle('');
    setNewMediaUrl('');
    setNewCoverImage('');
    setNewDescription('');
    setNewPracticePrompt('');
    setNewNotes('');
    setIsUploadModalOpen(false);
  };

  return (
    <div className="space-y-6 pb-24 animate-in fade-in duration-300">
      {/* Main Dark Immersive Spotify-Style Shell */}
      <div className="rounded-3xl overflow-hidden bg-gradient-to-b from-[#1e1814] via-[#14110f] to-[#0d0b0a] text-stone-100 border border-stone-800 shadow-2xl">
        {/* Top Hero Banner / Featured Stream */}
        {featuredEpisode && (
          <div className="relative p-6 sm:p-9 bg-gradient-to-br from-amber-950/70 via-[#1c1510] to-emerald-950/40 border-b border-white/10">
            <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute bottom-0 left-10 w-72 h-72 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

            <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center gap-6">
              {/* Album / Video Artwork */}
              <div
                onClick={() => playEpisode(featuredEpisode, true)}
                className="relative w-full sm:w-52 sm:h-52 aspect-video sm:aspect-square rounded-2xl overflow-hidden shadow-2xl border border-white/15 shrink-0 cursor-pointer group"
              >
                <img
                  src={featuredEpisode.coverImage}
                  alt={featuredEpisode.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-black/35 group-hover:bg-black/45 transition-colors flex items-center justify-center">
                  <div className="w-14 h-14 rounded-full bg-emerald-500 group-hover:bg-emerald-400 text-stone-950 flex items-center justify-center shadow-xl group-hover:scale-105 transition-all">
                    {currentEpisode?.id === featuredEpisode.id && isPlayingMedia ? (
                      <Pause className="w-6 h-6 fill-stone-950" />
                    ) : (
                      <Play className="w-6 h-6 fill-stone-950 ml-0.5" />
                    )}
                  </div>
                </div>
                <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full bg-black/70 backdrop-blur-md text-[10px] font-bold uppercase tracking-wider text-white flex items-center space-x-1 border border-white/15">
                  {featuredEpisode.format === 'video' ? (
                    <>
                      <Video className="w-3 h-3 text-emerald-400" />
                      <span>Video HD</span>
                    </>
                  ) : (
                    <>
                      <Headphones className="w-3 h-3 text-amber-300" />
                      <span>Audio & Guía</span>
                    </>
                  )}
                </span>
              </div>

              {/* Metadata & Channel Intro */}
              <div className="flex-1 min-w-0 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-xs font-bold">
                    <Radio className="w-3.5 h-3.5 animate-pulse" />
                    <span>Aquí y Ahora • Plataforma Audiovisual (Videos & Podcasts)</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsUploadModalOpen(true)}
                    className="px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold text-xs flex items-center space-x-1.5 shadow-md transition-all cursor-pointer"
                  >
                    <Plus className="w-4 h-4 stroke-[2.5]" />
                    <span>Subir Video o Podcast</span>
                  </button>
                </div>

                <div>
                  <span className="text-[11px] uppercase tracking-widest text-amber-300/90 font-bold">
                    {currentEpisode?.id === featuredEpisode.id
                      ? 'En reproducción • Conexión Espiritual y Vida Cotidiana'
                      : 'Estreno Destacado • Aquí y Ahora'}
                  </span>
                  <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold font-serif-sacred text-white leading-tight mt-0.5">
                    {featuredEpisode.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-stone-300 mt-1 font-light">
                    {featuredEpisode.subtitle}
                  </p>
                </div>

                <p className="text-xs text-stone-400 leading-relaxed line-clamp-2 max-w-2xl">
                  {featuredEpisode.description}
                </p>

                <div className="pt-1 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => playEpisode(featuredEpisode, true)}
                    className="px-5 py-2.5 rounded-full bg-emerald-500 hover:bg-emerald-400 text-stone-950 font-bold text-xs sm:text-sm flex items-center space-x-2 shadow-lg transition-all cursor-pointer"
                  >
                    {currentEpisode?.id === featuredEpisode.id && isPlayingMedia ? (
                      <>
                        <Pause className="w-4 h-4 fill-stone-950" />
                        <span>Pausar Transmisión</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-4 h-4 fill-stone-950" />
                        <span>
                          {featuredEpisode.format === 'video' ? 'Reproducir Video' : 'Escuchar Ahora'}
                        </span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleFavoriteEpisode(featuredEpisode.id)}
                    className="px-4 py-2.5 rounded-full bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold text-white flex items-center space-x-1.5 transition-colors cursor-pointer"
                  >
                    <Heart
                      className={`w-4 h-4 ${
                        favoriteEpisodeIds.includes(featuredEpisode.id)
                          ? 'text-emerald-400 fill-emerald-400'
                          : 'text-stone-300'
                      }`}
                    />
                    <span>
                      {favoriteEpisodeIds.includes(featuredEpisode.id)
                        ? 'En Tu Biblioteca'
                        : 'Guardar'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setInspectedEpisode(featuredEpisode)}
                    className="px-4 py-2.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-amber-200 flex items-center space-x-1.5 transition-colors cursor-pointer"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Práctica Cotidiana & Notas</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Curated Playlists / Series Row (Spotify Shelves) */}
        <div className="p-6 sm:px-8 sm:pt-7 sm:pb-4 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm sm:text-base font-bold text-white flex items-center space-x-2">
              <ListMusic className="w-4 h-4 text-emerald-400" />
              <span>Colecciones: Conexión Espiritual y Vida Diaria</span>
            </h3>
            {selectedCategory !== 'todos' && (
              <button
                type="button"
                onClick={() => setSelectedCategory('todos')}
                className="text-xs text-emerald-400 hover:text-emerald-300 font-semibold cursor-pointer"
              >
                Ver todos los episodios
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {mediaPlaylists.map(pl => {
              const isSelected = pl.categoryFilter && selectedCategory === pl.categoryFilter;
              const count = mediaEpisodes.filter(e =>
                pl.categoryFilter ? e.category === pl.categoryFilter : true
              ).length;
              return (
                <div
                  key={pl.id}
                  onClick={() =>
                    setSelectedCategory(
                      isSelected ? 'todos' : (pl.categoryFilter as MediaCategory) || 'todos'
                    )
                  }
                  className={`relative rounded-2xl p-4 bg-gradient-to-br ${pl.coverGradient} border transition-all cursor-pointer group flex flex-col justify-between min-h-[126px] ${
                    isSelected
                      ? 'border-emerald-400 ring-2 ring-emerald-400/30 shadow-lg'
                      : 'border-white/10 hover:border-white/30'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-white/75">
                        Serie • {count} episodios
                      </span>
                      {isSelected && (
                        <span className="w-5 h-5 rounded-full bg-emerald-500 text-stone-950 flex items-center justify-center">
                          <Check className="w-3 h-3 stroke-[3]" />
                        </span>
                      )}
                    </div>
                    <h4 className="font-serif-sacred font-bold text-base sm:text-lg text-white leading-snug">
                      {pl.title}
                    </h4>
                    <p className="text-[11px] text-white/75 line-clamp-2 leading-relaxed">
                      {pl.subtitle}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Filter Bar & Search (Format + Category + Library) */}
        <div className="px-6 sm:px-8 py-3 flex flex-col md:flex-row md:items-center justify-between gap-3 border-t border-white/5">
          {/* Pill Filters */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('todos');
                setSelectedFormat('todos');
              }}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors shrink-0 cursor-pointer ${
                selectedCategory === 'todos' && selectedFormat === 'todos'
                  ? 'bg-white text-stone-950'
                  : 'bg-white/10 text-stone-300 hover:bg-white/15'
              }`}
            >
              Todo ({mediaEpisodes.length})
            </button>

            <button
              type="button"
              onClick={() =>
                setSelectedFormat(prev => (prev === 'video' ? 'todos' : 'video'))
              }
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold flex items-center space-x-1.5 transition-colors shrink-0 cursor-pointer ${
                selectedFormat === 'video'
                  ? 'bg-emerald-500 text-stone-950 font-bold'
                  : 'bg-white/10 text-stone-300 hover:bg-white/15'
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
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold flex items-center space-x-1.5 transition-colors shrink-0 cursor-pointer ${
                selectedFormat === 'audio'
                  ? 'bg-amber-400 text-stone-950 font-bold'
                  : 'bg-white/10 text-stone-300 hover:bg-white/15'
              }`}
            >
              <Headphones className="w-3.5 h-3.5" />
              <span>Podcasts & Meditaciones</span>
            </button>

            <button
              type="button"
              onClick={() =>
                setSelectedCategory(prev => (prev === 'favoritos' ? 'todos' : 'favoritos'))
              }
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold flex items-center space-x-1.5 transition-colors shrink-0 cursor-pointer ${
                selectedCategory === 'favoritos'
                  ? 'bg-emerald-500 text-stone-950 font-bold'
                  : 'bg-white/10 text-stone-300 hover:bg-white/15'
              }`}
            >
              <Heart className="w-3.5 h-3.5" />
              <span>Tu Biblioteca ({favoriteEpisodeIds.length})</span>
            </button>
          </div>

          {/* Search input */}
          <div className="relative w-full md:w-64">
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Buscar tema, autor o práctica..."
              className="w-full pl-9 pr-3 py-1.5 bg-white/10 border border-white/10 rounded-full text-xs text-white placeholder:text-stone-400 focus:outline-none focus:border-emerald-400"
            />
          </div>
        </div>

        {/* Tracklist / Episodes Table (Spotify Track Rows) */}
        <div className="p-4 sm:p-8 pt-3 space-y-2">
          <div className="hidden sm:grid grid-cols-12 gap-4 px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-stone-400 border-b border-white/10">
            <div className="col-span-6"># • Episodio & Autor</div>
            <div className="col-span-3">Eje Espiritual</div>
            <div className="col-span-3 text-right flex items-center justify-end space-x-1">
              <Clock className="w-3.5 h-3.5" />
              <span>Duración & Acciones</span>
            </div>
          </div>

          {filteredEpisodes.length === 0 ? (
            <div className="text-center py-12 space-y-3">
              <p className="text-sm text-stone-400">
                No hay episodios que coincidan con este filtro.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('todos');
                  setSelectedFormat('todos');
                  setSearchQuery('');
                }}
                className="px-4 py-2 rounded-full bg-white/10 hover:bg-white/15 text-xs font-semibold text-white cursor-pointer"
              >
                Restablecer filtros
              </button>
            </div>
          ) : (
            <div className="space-y-1.5">
              {filteredEpisodes.map((ep, index) => {
                const isCurrent = currentEpisode?.id === ep.id;
                const isActivePlaying = isCurrent && isPlayingMedia;
                const isFav = favoriteEpisodeIds.includes(ep.id);
                const catMeta = CATEGORY_META[ep.category];

                return (
                  <div
                    key={ep.id}
                    className={`group rounded-2xl px-3 sm:px-4 py-3 transition-all border ${
                      isCurrent
                        ? 'bg-white/12 border-emerald-500/40'
                        : 'bg-white/[0.02] hover:bg-white/[0.08] border-transparent'
                    }`}
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-4 items-center">
                      {/* Left 6 cols: Play Index + Cover + Title/Subtitle */}
                      <div className="sm:col-span-6 flex items-center space-x-3.5 min-w-0">
                        <button
                          type="button"
                          onClick={() => playEpisode(ep, true)}
                          className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-all cursor-pointer ${
                            isActivePlaying
                              ? 'bg-emerald-500 text-stone-950 shadow-md'
                              : 'bg-white/10 group-hover:bg-emerald-500 text-stone-300 group-hover:text-stone-950'
                          }`}
                          title={isActivePlaying ? 'Pausar' : 'Reproducir'}
                        >
                          {isActivePlaying ? (
                            <Pause className="w-4 h-4 fill-current" />
                          ) : (
                            <Play className="w-4 h-4 fill-current ml-0.5" />
                          )}
                        </button>

                        <div
                          onClick={() => playEpisode(ep, true)}
                          className="relative w-12 h-12 rounded-xl overflow-hidden bg-stone-800 border border-white/10 shrink-0 cursor-pointer"
                        >
                          <img
                            src={ep.coverImage}
                            alt={ep.title}
                            className="w-full h-full object-cover"
                          />
                          <span className="absolute bottom-0.5 right-0.5 p-0.5 rounded bg-black/75 text-white">
                            {ep.format === 'video' ? (
                              <Video className="w-2.5 h-2.5 text-emerald-400" />
                            ) : (
                              <Headphones className="w-2.5 h-2.5 text-amber-300" />
                            )}
                          </span>
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center space-x-2">
                            <span className="text-[10px] font-mono text-stone-500 hidden md:inline">
                              {String(index + 1).padStart(2, '0')}
                            </span>
                            <button
                              type="button"
                              onClick={() => playEpisode(ep, true)}
                              className={`text-left font-bold text-xs sm:text-sm truncate block hover:underline cursor-pointer ${
                                isCurrent ? 'text-emerald-400' : 'text-white'
                              }`}
                            >
                              {ep.title}
                            </button>
                          </div>
                          <p className="text-[11px] text-stone-400 truncate mt-0.5">
                            {ep.author} • {ep.subtitle}
                          </p>
                        </div>
                      </div>

                      {/* Middle 3 cols: Category & Format Badges */}
                      <div className="sm:col-span-3 flex flex-wrap items-center gap-1.5 pl-12 sm:pl-0">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${catMeta.badgeClass}`}
                        >
                          {catMeta.label}
                        </span>
                      </div>

                      {/* Right 3 cols: Practice Guide, Favorite & Duration */}
                      <div className="sm:col-span-3 flex items-center justify-between sm:justify-end space-x-2.5 pl-12 sm:pl-0">
                        <button
                          type="button"
                          onClick={() => setInspectedEpisode(ep)}
                          title="Ver práctica cotidiana y reflexión"
                          className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/15 border border-white/10 text-[11px] text-amber-200 font-medium flex items-center space-x-1 transition-colors cursor-pointer"
                        >
                          <BookOpen className="w-3 h-3" />
                          <span>Guía</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => toggleFavoriteEpisode(ep.id)}
                          title={isFav ? 'Quitar de favoritos' : 'Guardar en favoritos'}
                          className="p-1.5 rounded-full hover:bg-white/10 transition-colors cursor-pointer"
                        >
                          <Heart
                            className={`w-4 h-4 ${
                              isFav
                                ? 'text-emerald-400 fill-emerald-400'
                                : 'text-stone-400 hover:text-white'
                            }`}
                          />
                        </button>

                        <span className="text-xs font-mono text-stone-400 w-11 text-right">
                          {ep.durationLabel}
                        </span>
                      </div>
                    </div>

                    {/* Optional subtle daily practice preview line */}
                    {ep.dailyPracticePrompt && (
                      <div className="mt-2.5 pt-2 border-t border-white/5 pl-12 flex items-start space-x-2 text-[11px] text-stone-400">
                        <Sparkles className="w-3.5 h-3.5 text-amber-400/80 shrink-0 mt-0.5" />
                        <p className="line-clamp-1">
                          <strong className="text-stone-300">Práctica cotidiana:</strong>{' '}
                          {ep.dailyPracticePrompt}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Secondary Community & Proseminar Spaces Strip */}
      <div className="rounded-3xl bg-white border border-stone-200/90 p-5 sm:p-6 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-stone-400 block">
              Espacios Complementarios de la Comunidad
            </span>
            <h3 className="text-base sm:text-lg font-serif-sacred font-bold text-stone-800">
              Vida del Proseminario, Inmersión y Formación
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('inicio')}
            className="text-xs font-semibold text-amber-800 hover:text-amber-950 inline-flex items-center space-x-1 cursor-pointer self-start sm:self-auto"
          >
            <span>Ver tablero general del Proseminario</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <button
            type="button"
            onClick={() => setActiveTab('inmersion')}
            className="text-left p-3.5 rounded-2xl bg-stone-50 hover:bg-emerald-50/60 border border-stone-200 hover:border-emerald-300 transition-all group cursor-pointer"
          >
            <div className="flex items-center justify-between mb-1.5">
              <span className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center">
                <MapPin className="w-4 h-4" />
              </span>
              <span className="text-[10px] font-semibold text-emerald-800 bg-emerald-100/80 px-2 py-0.5 rounded-full">
                {immersionTrip.datesText}
              </span>
            </div>
            <h4 className="font-bold text-stone-900 text-xs sm:text-sm font-serif">
              Inmersión Granja Épicos
            </h4>
            <p className="text-[11px] text-stone-500 mt-0.5 line-clamp-1">
              Mapa, ritmo diario y preparativos del retiro.
            </p>
          </button>

          <button
            type="button"
            onClick={() => setViewMode('landing')}
            className="text-left p-3.5 rounded-2xl bg-stone-50 hover:bg-amber-50/70 border border-stone-200 hover:border-amber-300 transition-all group cursor-pointer"
          >
            <div className="flex items-center justify-between mb-1.5">
              <span className="w-7 h-7 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center">
                <HeartHandshake className="w-4 h-4" />
              </span>
              <span className="text-[10px] font-mono font-bold text-amber-900 bg-amber-100/80 px-2 py-0.5 rounded-full">
                {Math.round((fundraiser.currentAmount / fundraiser.goalAmount) * 100)}%
              </span>
            </div>
            <h4 className="font-bold text-stone-900 text-xs sm:text-sm font-serif">
              Campaña Solidaria
            </h4>
            <p className="text-[11px] text-stone-500 mt-0.5 line-clamp-1">
              Fondo comunitario, flyers y canales de aporte.
            </p>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('calendario_clases')}
            className="text-left p-3.5 rounded-2xl bg-stone-50 hover:bg-stone-100 border border-stone-200 hover:border-stone-300 transition-all group cursor-pointer"
          >
            <div className="flex items-center justify-between mb-1.5">
              <span className="w-7 h-7 rounded-lg bg-stone-200 text-stone-700 flex items-center justify-center">
                <CalendarDays className="w-4 h-4" />
              </span>
              <span className="text-[10px] font-semibold text-stone-600">
                {classes.length} encuentros
              </span>
            </div>
            <h4 className="font-bold text-stone-900 text-xs sm:text-sm font-serif">
              Calendario & Clases
            </h4>
            <p className="text-[11px] text-stone-500 mt-0.5 line-clamp-1">
              Temarios, sacerdotes y apuntes de cursada.
            </p>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('estudio')}
            className="text-left p-3.5 rounded-2xl bg-stone-50 hover:bg-blue-50/50 border border-stone-200 hover:border-blue-300 transition-all group cursor-pointer"
          >
            <div className="flex items-center justify-between mb-1.5">
              <span className="w-7 h-7 rounded-lg bg-blue-100 text-blue-800 flex items-center justify-center">
                <GraduationCap className="w-4 h-4" />
              </span>
              <span className="text-[10px] font-semibold text-blue-800">
                Biblioteca
              </span>
            </div>
            <h4 className="font-bold text-stone-900 text-xs sm:text-sm font-serif">
              Bibliografía & Dudas
            </h4>
            <p className="text-[11px] text-stone-500 mt-0.5 line-clamp-1">
              Textos formativos, resúmenes y foro de preguntas.
            </p>
          </button>
        </div>
      </div>

      {/* Modal: Inspect Episode Details & Daily Practice */}
      <Modal
        isOpen={Boolean(inspectedEpisode)}
        onClose={() => setInspectedEpisode(null)}
        title={inspectedEpisode?.title || 'Detalle del Episodio'}
        subtitle={
          inspectedEpisode
            ? `${inspectedEpisode.author} (${inspectedEpisode.authorRole}) • ${inspectedEpisode.durationLabel}`
            : ''
        }
        maxWidth="2xl"
      >
        {inspectedEpisode && (
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row gap-4 items-start">
              <img
                src={inspectedEpisode.coverImage}
                alt={inspectedEpisode.title}
                className="w-full sm:w-36 h-36 rounded-2xl object-cover border border-stone-200 shrink-0"
              />
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-900 border border-amber-200">
                    {CATEGORY_META[inspectedEpisode.category].label}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-stone-100 text-stone-700 border border-stone-200 uppercase">
                    {inspectedEpisode.format}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-stone-700 font-serif leading-relaxed">
                  {inspectedEpisode.description}
                </p>
              </div>
            </div>

            {inspectedEpisode.dailyPracticePrompt && (
              <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 space-y-1.5">
                <div className="text-xs font-bold uppercase tracking-wider text-emerald-900 flex items-center space-x-1.5">
                  <Sparkles className="w-4 h-4 text-emerald-700" />
                  <span>Práctica para llevar a tu vida cotidiana</span>
                </div>
                <p className="text-xs sm:text-sm text-emerald-950 font-serif leading-relaxed">
                  {inspectedEpisode.dailyPracticePrompt}
                </p>
              </div>
            )}

            {inspectedEpisode.transcriptOrNotes && (
              <div className="bg-[#FAF7F2] border border-amber-200/80 rounded-2xl p-4 space-y-1.5">
                <span className="text-xs font-bold uppercase tracking-wider text-amber-900 block">
                  Apuntes, Versos y Guía de Contemplación
                </span>
                <p className="text-xs sm:text-sm text-stone-700 font-serif leading-relaxed whitespace-pre-line">
                  {inspectedEpisode.transcriptOrNotes}
                </p>
              </div>
            )}

            <div className="flex items-center justify-end gap-3 pt-2 border-t border-stone-100">
              <button
                type="button"
                onClick={() => setInspectedEpisode(null)}
                className="px-4 py-2 rounded-xl border border-stone-200 text-xs font-semibold text-stone-600 hover:bg-stone-50 cursor-pointer"
              >
                Cerrar
              </button>
              <button
                type="button"
                onClick={() => {
                  playEpisode(inspectedEpisode, true);
                  setInspectedEpisode(null);
                }}
                className="px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold flex items-center space-x-2 shadow-xs cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-white" />
                <span>
                  {inspectedEpisode.format === 'video' ? 'Reproducir Video' : 'Reproducir Audio'}
                </span>
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Modal: Publish New Specialized Video / Audio Episode */}
      <Modal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        title="Subir Contenido a Aquí y Ahora"
        subtitle="Publica un video, podcast o meditación sobre conexión espiritual y vida cotidiana"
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
              <span>Audio / Podcast / Meditación</span>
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
                className="w-full px-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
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
                className="w-full px-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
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
                className="w-full px-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Rol o Espacio
              </label>
              <input
                type="text"
                value={newAuthorRole}
                onChange={e => setNewAuthorRole(e.target.value)}
                className="w-full px-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Colección / Eje Temático
              </label>
              <select
                value={newCategory}
                onChange={e => setNewCategory(e.target.value as MediaCategory)}
                className="w-full px-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
              >
                <option value="vida_cotidiana">Lo Sagrado en lo Cotidiano</option>
                <option value="meditacion_ritmo">Meditación & Ritmo Diario</option>
                <option value="evangelio_vivo">Evangelio Vivo</option>
                <option value="tierra_comunidad">Tierra & Comunidad</option>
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
                className="w-full px-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs sm:text-sm font-mono focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                {newFormat === 'video'
                  ? 'Enlace del Video (MP4 directo, YouTube o Google Drive) *'
                  : 'Enlace de Audio MP3 (o déjalo vacío para usar fondo sonoro meditativo)'}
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
                className="w-full px-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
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
                  className="w-full px-3.5 py-2 bg-amber-50/60 border border-amber-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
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
                placeholder="https://... (si se deja vacío se asigna arte acorde al eje temático)"
                className="w-full px-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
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
                placeholder="¿De qué trata este episodio y cómo ayuda en la vida diaria?"
                className="w-full p-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-emerald-800 mb-1">
                Ejercicio o práctica concreta para la vida cotidiana (Opcional)
              </label>
              <input
                type="text"
                value={newPracticePrompt}
                onChange={e => setNewPracticePrompt(e.target.value)}
                placeholder="Ej: Antes de encender pantallas hoy, dedica 3 minutos a agradecer..."
                className="w-full px-3.5 py-2 bg-emerald-50/50 border border-emerald-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Notas, citas o texto guía para leer mientras se escucha (Opcional)
              </label>
              <textarea
                rows={3}
                value={newNotes}
                onChange={e => setNewNotes(e.target.value)}
                placeholder="Versos, preguntas contemplativas o síntesis escrita..."
                className="w-full p-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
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
              className="px-5 py-2.5 rounded-xl bg-amber-800 hover:bg-amber-900 text-white text-xs font-bold flex items-center space-x-1.5 shadow-sm cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Publicar en el Canal</span>
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
