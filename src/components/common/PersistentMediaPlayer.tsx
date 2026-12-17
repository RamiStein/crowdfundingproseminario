import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Heart,
  Video,
  Headphones,
  Maximize2,
  Minimize2,
  X,
  Sparkles,
  BookOpen
} from 'lucide-react';

// Helper to detect external embeds (YouTube / Google Drive)
function getEmbedInfo(url: string): { type: 'youtube' | 'drive' | 'direct'; embedUrl: string } {
  if (!url) return { type: 'direct', embedUrl: '' };

  // YouTube
  const ytMatch = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  );
  if (ytMatch) {
    return {
      type: 'youtube',
      embedUrl: `https://www.youtube.com/embed/${ytMatch[1]}?autoplay=1&rel=0`
    };
  }

  // Google Drive
  const driveMatch = url.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (driveMatch) {
    return {
      type: 'drive',
      embedUrl: `https://drive.google.com/file/d/${driveMatch[1]}/preview`
    };
  }

  return { type: 'direct', embedUrl: url };
}

// Harmonic presets in Hz for contemplative ambient soundscapes (Web Audio API)
const AMBIENT_CHORDS: Record<string, number[]> = {
  amanecer: [174.61, 261.63, 329.63, 392.0], // Fmaj7 warm sunrise
  campana_altar: [196.0, 293.66, 392.0, 493.88], // G5 sacred resonance
  tierra_viva: [146.83, 220.0, 293.66, 369.99], // D major grounded earth
  retrospectiva: [130.81, 196.0, 246.94, 329.63] // Cmaj7 peaceful night
};

export const PersistentMediaPlayer: React.FC = () => {
  const {
    currentEpisode,
    isPlayingMedia,
    togglePlayPauseMedia,
    playNextEpisode,
    playPreviousEpisode,
    closeMediaPlayer,
    favoriteEpisodeIds,
    toggleFavoriteEpisode,
    isVideoStageExpanded,
    setIsVideoStageExpanded,
    openPortalTab,
    viewMode,
    activeTab
  } = useApp();

  const mediaRef = useRef<HTMLVideoElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const oscNodesRef = useRef<OscillatorNode[]>([]);
  const bellIntervalRef = useRef<number | null>(null);

  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState<1 | 1.25 | 1.5>(1);
  const [showNotesDrawer, setShowNotesDrawer] = useState(false);

  const isAmbient =
    currentEpisode?.sourceType === 'ambient' ||
    (currentEpisode?.format === 'audio' && !currentEpisode?.mediaUrl);

  const embedInfo = getEmbedInfo(currentEpisode?.mediaUrl || '');
  const isExternalEmbed = embedInfo.type === 'youtube' || embedInfo.type === 'drive';

  // Stop Web Audio synth cleanly
  const stopAmbientAudio = () => {
    if (bellIntervalRef.current) {
      window.clearInterval(bellIntervalRef.current);
      bellIntervalRef.current = null;
    }
    oscNodesRef.current.forEach(osc => {
      try {
        osc.stop();
        osc.disconnect();
      } catch {
        // ignore if already stopped
      }
    });
    oscNodesRef.current = [];
    if (audioCtxRef.current) {
      try {
        audioCtxRef.current.close();
      } catch {
        // ignore
      }
      audioCtxRef.current = null;
      masterGainRef.current = null;
    }
  };

  // Start soothing contemplative Web Audio pad + gentle sacred chime
  const startAmbientAudio = (preset = 'amanecer', targetVol = 0.8) => {
    stopAmbientAudio();
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;

      const master = ctx.createGain();
      master.gain.setValueAtTime(0.001, ctx.currentTime);
      master.gain.exponentialRampToValueAtTime(Math.max(0.001, targetVol * 0.14), ctx.currentTime + 1.8);
      master.connect(ctx.destination);
      masterGainRef.current = master;

      const freqs = AMBIENT_CHORDS[preset] || AMBIENT_CHORDS.amanecer;
      const createdOscs: OscillatorNode[] = [];

      freqs.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const voiceGain = ctx.createGain();
        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();

        osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(freq, ctx.currentTime);

        // Slow breathing modulation
        lfo.type = 'sine';
        lfo.frequency.setValueAtTime(0.08 + idx * 0.03, ctx.currentTime);
        lfoGain.gain.setValueAtTime(0.08, ctx.currentTime);
        lfo.connect(lfoGain);
        lfoGain.connect(voiceGain.gain);

        voiceGain.gain.setValueAtTime(idx === 0 ? 0.35 : 0.18 / idx, ctx.currentTime);
        osc.connect(voiceGain);
        voiceGain.connect(master);

        osc.start();
        lfo.start();
        createdOscs.push(osc, lfo);
      });

      // Gentle contemplative bell harmonic every 14 seconds
      const triggerSoftChime = () => {
        if (!audioCtxRef.current || !masterGainRef.current) return;
        const c = audioCtxRef.current;
        const bellOsc = c.createOscillator();
        const bellGain = c.createGain();
        const baseFreq = freqs[2] * 2;
        bellOsc.type = 'sine';
        bellOsc.frequency.setValueAtTime(baseFreq, c.currentTime);

        bellGain.gain.setValueAtTime(0.001, c.currentTime);
        bellGain.gain.exponentialRampToValueAtTime(0.12, c.currentTime + 0.08);
        bellGain.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 5.5);

        bellOsc.connect(bellGain);
        bellGain.connect(masterGainRef.current);
        bellOsc.start();
        bellOsc.stop(c.currentTime + 5.6);
      };

      triggerSoftChime();
      bellIntervalRef.current = window.setInterval(triggerSoftChime, 14000);
      oscNodesRef.current = createdOscs;
    } catch {
      // Web Audio blocked or unavailable
    }
  };

  // Reset progress when episode changes
  useEffect(() => {
    if (!currentEpisode) {
      stopAmbientAudio();
      return;
    }
    setCurrentTime(0);
    setDuration(currentEpisode.durationSeconds || 300);
  }, [currentEpisode?.id]);

  // Handle Ambient Audio playback lifecycle & timer
  useEffect(() => {
    if (!currentEpisode || !isAmbient) {
      stopAmbientAudio();
      return;
    }

    if (isPlayingMedia) {
      startAmbientAudio(currentEpisode.ambientPreset || 'amanecer', isMuted ? 0 : volume);
      const timer = window.setInterval(() => {
        setCurrentTime(prev => {
          const maxDur = currentEpisode.durationSeconds || 300;
          if (prev + 1 >= maxDur) {
            playNextEpisode();
            return 0;
          }
          return prev + 1;
        });
      }, 1000);
      return () => {
        window.clearInterval(timer);
        stopAmbientAudio();
      };
    } else {
      stopAmbientAudio();
    }
  }, [currentEpisode?.id, isAmbient, isPlayingMedia]);

  // Adjust ambient volume dynamically
  useEffect(() => {
    if (masterGainRef.current && audioCtxRef.current) {
      const effective = isMuted ? 0.0001 : Math.max(0.0001, volume * 0.14);
      masterGainRef.current.gain.setTargetAtTime(effective, audioCtxRef.current.currentTime, 0.1);
    }
  }, [volume, isMuted]);

  // Handle HTML5 Video / Audio direct element sync
  useEffect(() => {
    const el = mediaRef.current;
    if (!el || !currentEpisode || isAmbient || isExternalEmbed) return;

    el.volume = isMuted ? 0 : volume;
    el.playbackRate = playbackRate;

    if (isPlayingMedia) {
      el.play().catch(() => {
        // Autoplay restriction fallback
      });
    } else {
      el.pause();
    }
  }, [currentEpisode?.id, isPlayingMedia, isAmbient, isExternalEmbed, volume, isMuted, playbackRate]);

  // Cleanup on unmount
  useEffect(() => {
    return () => stopAmbientAudio();
  }, []);

  if (!currentEpisode) return null;

  const isFav = favoriteEpisodeIds.includes(currentEpisode.id);
  const showFloatingVideoWindow =
    currentEpisode.format === 'video' && isVideoStageExpanded;

  const formatTime = (sec: number) => {
    if (!Number.isFinite(sec) || sec < 0) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const nextVal = Number(e.target.value);
    setCurrentTime(nextVal);
    if (!isAmbient && !isExternalEmbed && mediaRef.current) {
      mediaRef.current.currentTime = nextVal;
    }
  };

  const cycleSpeed = () => {
    setPlaybackRate(prev => (prev === 1 ? 1.25 : prev === 1.25 ? 1.5 : 1));
  };

  const progressPercent =
    duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <>
      {/* Floating / Expandable Video Stage OR Hidden Audio Engine */}
      {!isAmbient && (
        <div
          className={
            showFloatingVideoWindow
              ? 'fixed bottom-24 right-4 sm:right-6 z-50 w-[92vw] sm:w-[420px] bg-stone-950 rounded-2xl border border-amber-500/40 shadow-2xl overflow-hidden animate-in slide-in-from-bottom-4 duration-200'
              : 'sr-only pointer-events-none fixed -bottom-96'
          }
        >
          {showFloatingVideoWindow && (
            <div className="flex items-center justify-between px-3.5 py-2 bg-stone-900/95 border-b border-stone-800 text-xs text-stone-200">
              <div className="flex items-center space-x-2 truncate pr-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
                <span className="font-semibold truncate">{currentEpisode.title}</span>
              </div>
              <div className="flex items-center space-x-1 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsVideoStageExpanded(false)}
                  title="Minimizar video y seguir escuchando"
                  className="p-1 text-stone-400 hover:text-white rounded-lg hover:bg-stone-800 transition-colors cursor-pointer"
                >
                  <Minimize2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          <div className="relative aspect-video bg-black">
            {isExternalEmbed ? (
              <iframe
                src={embedInfo.embedUrl}
                title={currentEpisode.title}
                className="w-full h-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            ) : (
              <video
                ref={mediaRef}
                src={currentEpisode.mediaUrl}
                poster={currentEpisode.coverImage}
                playsInline
                controls={showFloatingVideoWindow}
                onTimeUpdate={() => {
                  if (mediaRef.current) setCurrentTime(mediaRef.current.currentTime);
                }}
                onLoadedMetadata={() => {
                  if (mediaRef.current && Number.isFinite(mediaRef.current.duration)) {
                    setDuration(mediaRef.current.duration);
                  }
                }}
                onEnded={playNextEpisode}
                className="w-full h-full object-contain"
              />
            )}
          </div>
        </div>
      )}

      {/* Contemplative Guide & Daily Practice Drawer */}
      {showNotesDrawer && (
        <div className="fixed bottom-24 left-4 right-4 sm:left-auto sm:right-6 z-50 sm:w-[440px] bg-stone-950/98 backdrop-blur-xl text-stone-100 rounded-2xl border border-amber-500/30 shadow-2xl p-5 space-y-3.5 animate-in slide-in-from-bottom-4 duration-200 max-h-[65vh] overflow-y-auto">
          <div className="flex items-start justify-between gap-2 border-b border-stone-800 pb-3">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400 flex items-center space-x-1">
                <Sparkles className="w-3 h-3" />
                <span>Guía Espiritual & Práctica Cotidiana</span>
              </span>
              <h4 className="font-serif-sacred font-bold text-base text-white mt-0.5">
                {currentEpisode.title}
              </h4>
            </div>
            <button
              type="button"
              onClick={() => setShowNotesDrawer(false)}
              className="p-1 text-stone-400 hover:text-white rounded-lg hover:bg-stone-800 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {currentEpisode.dailyPracticePrompt && (
            <div className="bg-emerald-950/60 border border-emerald-700/50 rounded-xl p-3.5 space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-300 block">
                Ejercicio para tu vida cotidiana hoy:
              </span>
              <p className="text-xs text-emerald-100 font-serif leading-relaxed">
                {currentEpisode.dailyPracticePrompt}
              </p>
            </div>
          )}

          {currentEpisode.transcriptOrNotes && (
            <div className="space-y-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400 block">
                Notas y palabras clave del episodio:
              </span>
              <p className="text-xs text-stone-300 font-serif leading-relaxed whitespace-pre-line">
                {currentEpisode.transcriptOrNotes}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Bottom Persistent Spotify-Style Dock */}
      <div className="fixed bottom-0 inset-x-0 z-50 bg-[#12100e]/95 backdrop-blur-xl border-t border-stone-800 text-white shadow-[0_-10px_30px_rgba(0,0,0,0.45)]">
        {/* Thin top progress highlight on mobile */}
        <div className="sm:hidden w-full h-1 bg-stone-800">
          <div
            className="h-full bg-gradient-to-r from-emerald-500 to-amber-400 transition-all"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-20 flex items-center justify-between gap-3">
          {/* Left: Cover, Title, Author & Favorite */}
          <div className="flex items-center space-x-3 min-w-0 flex-1 sm:max-w-xs">
            <div
              onClick={() => openPortalTab('canal_espiritual')}
              className="relative w-12 h-12 rounded-xl overflow-hidden bg-stone-800 border border-stone-700 shrink-0 cursor-pointer group"
            >
              <img
                src={currentEpisode.coverImage}
                alt={currentEpisode.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform"
              />
              <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                {currentEpisode.format === 'video' ? (
                  <Video className="w-4 h-4 text-white" />
                ) : (
                  <Headphones className="w-4 h-4 text-white" />
                )}
              </div>
            </div>

            <div className="min-w-0 flex-1">
              <button
                type="button"
                onClick={() => openPortalTab('canal_espiritual')}
                className="text-left block w-full truncate text-xs sm:text-sm font-bold text-stone-100 hover:text-amber-300 transition-colors cursor-pointer"
              >
                {currentEpisode.title}
              </button>
              <div className="flex items-center space-x-1.5 text-[11px] text-stone-400 truncate">
                <span className="truncate">{currentEpisode.author}</span>
                {isAmbient && (
                  <span className="px-1.5 py-0.2 bg-amber-950/80 text-amber-300 border border-amber-700/40 rounded text-[9px] uppercase font-semibold shrink-0">
                    Sonido Meditativo
                  </span>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => toggleFavoriteEpisode(currentEpisode.id)}
              title={isFav ? 'Quitar de favoritos' : 'Guardar en Tu Biblioteca'}
              className="p-1.5 rounded-full hover:bg-stone-800 transition-colors shrink-0 cursor-pointer"
            >
              <Heart
                className={`w-4 h-4 ${
                  isFav ? 'text-emerald-400 fill-emerald-400' : 'text-stone-400 hover:text-white'
                }`}
              />
            </button>
          </div>

          {/* Center: Playback Controls & Seek Bar */}
          <div className="flex flex-col items-center justify-center flex-1 max-w-xl">
            <div className="flex items-center space-x-4">
              <button
                type="button"
                onClick={playPreviousEpisode}
                title="Episodio anterior"
                className="p-1.5 text-stone-400 hover:text-white transition-colors cursor-pointer"
              >
                <SkipBack className="w-4 h-4 fill-current" />
              </button>

              <button
                type="button"
                onClick={togglePlayPauseMedia}
                title={isPlayingMedia ? 'Pausar' : 'Reproducir'}
                className="w-10 h-10 rounded-full bg-white hover:scale-105 text-stone-950 flex items-center justify-center shadow-md transition-all cursor-pointer"
              >
                {isPlayingMedia ? (
                  <Pause className="w-4 h-4 fill-stone-950" />
                ) : (
                  <Play className="w-4 h-4 fill-stone-950 ml-0.5" />
                )}
              </button>

              <button
                type="button"
                onClick={playNextEpisode}
                title="Siguiente episodio"
                className="p-1.5 text-stone-400 hover:text-white transition-colors cursor-pointer"
              >
                <SkipForward className="w-4 h-4 fill-current" />
              </button>
            </div>

            {!isExternalEmbed && (
              <div className="hidden sm:flex items-center space-x-2.5 w-full mt-1.5">
                <span className="text-[10px] font-mono text-stone-400 w-9 text-right">
                  {formatTime(currentTime)}
                </span>
                <input
                  type="range"
                  min={0}
                  max={duration || 100}
                  step={1}
                  value={Math.min(currentTime, duration || 100)}
                  onChange={handleSeek}
                  className="flex-1 h-1 bg-stone-700 rounded-lg appearance-none cursor-pointer accent-emerald-400"
                />
                <span className="text-[10px] font-mono text-stone-400 w-9">
                  {formatTime(duration)}
                </span>
              </div>
            )}
          </div>

          {/* Right: Practice Notes, Video Toggle, Speed, Volume & Close */}
          <div className="flex items-center justify-end space-x-1.5 sm:space-x-2.5 flex-1 sm:max-w-xs">
            {/* Guide / Practice drawer button */}
            <button
              type="button"
              onClick={() => setShowNotesDrawer(prev => !prev)}
              title="Ver práctica cotidiana y notas del episodio"
              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold flex items-center space-x-1 border transition-colors cursor-pointer ${
                showNotesDrawer
                  ? 'bg-amber-600/30 border-amber-400 text-amber-200'
                  : 'bg-stone-900 border-stone-700 text-stone-300 hover:text-white hover:border-stone-600'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden lg:inline">Práctica</span>
            </button>

            {/* Video window toggle if episode is video */}
            {currentEpisode.format === 'video' && (
              <button
                type="button"
                onClick={() => setIsVideoStageExpanded(!isVideoStageExpanded)}
                title={isVideoStageExpanded ? 'Ocultar ventana de video' : 'Mostrar video'}
                className={`p-2 rounded-lg border text-xs transition-colors cursor-pointer ${
                  isVideoStageExpanded
                    ? 'bg-emerald-900/50 border-emerald-500/60 text-emerald-300'
                    : 'bg-stone-900 border-stone-700 text-stone-400 hover:text-white'
                }`}
              >
                <Maximize2 className="w-3.5 h-3.5" />
              </button>
            )}

            {/* Go to full channel button if user is on landing or another tab */}
            {(viewMode !== 'portal' || activeTab !== 'canal_espiritual') && (
              <button
                type="button"
                onClick={() => openPortalTab('canal_espiritual')}
                className="hidden md:inline-flex px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-stone-950 font-bold text-[11px] transition-colors cursor-pointer"
              >
                Ir al Canal
              </button>
            )}

            {/* Playback rate */}
            {!isAmbient && !isExternalEmbed && (
              <button
                type="button"
                onClick={cycleSpeed}
                title="Velocidad de reproducción"
                className="hidden md:inline-block px-2 py-1 rounded-md bg-stone-900 border border-stone-700 text-[10px] font-mono font-bold text-stone-300 hover:text-white cursor-pointer"
              >
                {playbackRate}x
              </button>
            )}

            {/* Volume */}
            <div className="hidden lg:flex items-center space-x-1.5">
              <button
                type="button"
                onClick={() => setIsMuted(prev => !prev)}
                className="text-stone-400 hover:text-white cursor-pointer"
              >
                {isMuted || volume === 0 ? (
                  <VolumeX className="w-4 h-4" />
                ) : (
                  <Volume2 className="w-4 h-4" />
                )}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={isMuted ? 0 : volume}
                onChange={e => {
                  setVolume(Number(e.target.value));
                  setIsMuted(false);
                }}
                className="w-16 h-1 bg-stone-700 rounded-lg appearance-none cursor-pointer accent-stone-200"
              />
            </div>

            <button
              type="button"
              onClick={closeMediaPlayer}
              title="Cerrar reproductor"
              className="p-1.5 text-stone-500 hover:text-stone-200 rounded-lg hover:bg-stone-800 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </>
  );
};
