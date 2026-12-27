import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  UserProfile, 
  PriestArticle, 
  BulletinPost, 
  QuestionPost, 
  BookResource, 
  StudySummary, 
  MeetingRoom,
  LiturgicalInfo,
  AttendanceSession,
  AttendanceStatus,
  FundraiserCampaign,
  ImmersionTrip,
  ProseminarClass,
  MediaEpisode,
  MediaPlaylist,
  EventRegistration
} from '../types';
import { StorageService } from '../services/storage';
import { CURRENT_LITURGICAL_INFO, SEED_MEDIA_PLAYLISTS } from '../data/seedData';

export type ViewMode = 'landing' | 'portal' | 'event';

function detectViewModeFromUrl(): ViewMode {
  if (typeof window === 'undefined') return 'portal';
  const pathname = window.location.pathname.toLowerCase().replace(/\/+$/, '');
  const hash = window.location.hash.toLowerCase();
  if (
    pathname.endsWith('/eventos') ||
    pathname.endsWith('/encuentro') ||
    pathname.endsWith('/nutricion-espiritual') ||
    pathname.endsWith('/evento') ||
    hash === '#eventos' ||
    hash === '#encuentro' ||
    hash === '#nutricion-espiritual' ||
    hash === '#evento'
  ) {
    return 'event';
  }
  if (
    pathname.endsWith('/campana') ||
    pathname.endsWith('/donar') ||
    hash === '#campana' ||
    hash === '#donar' ||
    hash === '#crowdfunding'
  ) {
    return 'landing';
  }
  return 'portal';
}

export type ActiveTab = 
  | 'inicio' 
  | 'canal_espiritual'
  | 'inmersion' 
  | 'recaudacion' 
  | 'calendario_clases'
  | 'asistencia' 
  | 'estudio' 
  | 'salas_cartelera'
  | 'noticias';

interface AppContextType {
  viewMode: ViewMode;
  setViewMode: (mode: ViewMode) => void;
  openPortalTab: (tab: ActiveTab) => void;
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  activeUser: UserProfile;
  setActiveUser: (user: UserProfile) => void;
  availableUsers: UserProfile[];
  registerParticipant: (data: { name: string; locality: string; email?: string; phone?: string; bio?: string }) => void;
  isPriest: boolean;
  isAuthModalOpen: boolean;
  setIsAuthModalOpen: (open: boolean) => void;
  liturgicalInfo: LiturgicalInfo;
  
  // Immersion Trip
  immersionTrip: ImmersionTrip;

  // Classes Calendar
  classes: ProseminarClass[];
  addClass: (cls: Omit<ProseminarClass, 'id'>) => void;
  updateClassNote: (classId: string, note: string) => void;

  // Attendance
  attendanceSessions: AttendanceSession[];
  updateAttendance: (sessionId: string, userId: string, status: AttendanceStatus, note?: string) => void;
  addAttendanceSession: (title: string, date: string, type: AttendanceSession['type']) => void;

  // Fundraiser Campaign
  fundraiser: FundraiserCampaign;
  addDonation: (donorName: string, amount: number, message?: string, isAnonymous?: boolean) => void;

  // Articles
  articles: PriestArticle[];
  likeArticle: (id: string) => void;
  addArticle: (article: Omit<PriestArticle, 'id' | 'likes' | 'date'>) => void;

  // Bulletin
  bulletinPosts: BulletinPost[];
  addBulletinPost: (post: Omit<BulletinPost, 'id' | 'author' | 'date' | 'commentsCount'>) => void;

  // Questions
  questions: QuestionPost[];
  addQuestion: (q: { title: string; content: string; category: QuestionPost['category']; tags: string[] }) => void;
  addAnswer: (questionId: string, content: string) => void;
  upvoteAnswer: (questionId: string, answerId: string) => void;

  // Books
  books: BookResource[];
  updateBookStatus: (bookId: string, status: BookResource['readingStatus']) => void;
  addBook: (book: Omit<BookResource, 'id'>) => void;

  // Summaries
  summaries: StudySummary[];
  addSummary: (summary: { title: string; theme: string; cycleModule: string; relatedBookOrLecture?: string; content: string; keyTakeaways: string[]; tags: string[] }) => void;
  likeSummary: (id: string) => void;

  // Meetings
  meetings: MeetingRoom[];
  addMeeting: (meeting: Omit<MeetingRoom, 'id' | 'host' | 'participantsCount' | 'isLiveNow'>) => void;
  joinMeeting: (id: string) => void;

  // Streaming Channel (Spotify-style Video & Audio)
  mediaEpisodes: MediaEpisode[];
  mediaPlaylists: MediaPlaylist[];
  favoriteEpisodeIds: string[];
  currentEpisode: MediaEpisode | null;
  isPlayingMedia: boolean;
  isVideoStageExpanded: boolean;
  setIsVideoStageExpanded: (expanded: boolean) => void;
  playEpisode: (episode: MediaEpisode, expandVideo?: boolean) => void;
  togglePlayPauseMedia: () => void;
  playNextEpisode: () => void;
  playPreviousEpisode: () => void;
  closeMediaPlayer: () => void;
  toggleFavoriteEpisode: (episodeId: string) => void;
  addMediaEpisode: (episode: Omit<MediaEpisode, 'id' | 'publishedDate' | 'playsCount' | 'likesCount'>) => void;

  // Event Registrations (Nutrición Espiritual)
  eventRegistrations: EventRegistration[];
  addEventRegistration: (reg: EventRegistration) => void;
  toggleEventCheckIn: (id: string) => void;
  deleteEventRegistration: (id: string) => void;

  // Search & Global state
  globalSearchQuery: string;
  setGlobalSearchQuery: (query: string) => void;
  isSearchModalOpen: boolean;
  setIsSearchModalOpen: (open: boolean) => void;
  activeMeetingForCall: MeetingRoom | null;
  setActiveMeetingForCall: (meeting: MeetingRoom | null) => void;

  // Reset demo
  resetData: () => void;
  
  // Toast
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [viewMode, setViewModeState] = useState<ViewMode>(detectViewModeFromUrl);
  const [activeTab, setActiveTab] = useState<ActiveTab>(() => {
    if (typeof window !== 'undefined' && window.location.hash === '#resumen') {
      return 'inicio';
    }
    return 'canal_espiritual';
  });
  const [activeUser, setActiveUserState] = useState<UserProfile>(StorageService.getActiveUser());
  const [availableUsers, setAvailableUsers] = useState<UserProfile[]>(StorageService.getUsers());
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [liturgicalInfo] = useState<LiturgicalInfo>(CURRENT_LITURGICAL_INFO);

  const isPriest = activeUser.role === 'sacerdote';

  const [articles, setArticles] = useState<PriestArticle[]>([]);
  const [bulletinPosts, setBulletinPosts] = useState<BulletinPost[]>([]);
  const [questions, setQuestions] = useState<QuestionPost[]>([]);
  const [books, setBooks] = useState<BookResource[]>([]);
  const [summaries, setSummaries] = useState<StudySummary[]>([]);
  const [meetings, setMeetings] = useState<MeetingRoom[]>([]);
  
  // New States
  const [attendanceSessions, setAttendanceSessions] = useState<AttendanceSession[]>([]);
  const [fundraiser, setFundraiser] = useState<FundraiserCampaign>(StorageService.getFundraiser());
  const [immersionTrip, setImmersionTrip] = useState<ImmersionTrip>(StorageService.getTrip());
  const [classes, setClasses] = useState<ProseminarClass[]>([]);

  // Streaming Channel States
  const [mediaEpisodes, setMediaEpisodes] = useState<MediaEpisode[]>(StorageService.getMediaEpisodes());
  const [mediaPlaylists] = useState<MediaPlaylist[]>(SEED_MEDIA_PLAYLISTS);
  const [favoriteEpisodeIds, setFavoriteEpisodeIds] = useState<string[]>(StorageService.getFavoriteEpisodeIds());
  const [currentEpisode, setCurrentEpisode] = useState<MediaEpisode | null>(null);
  const [isPlayingMedia, setIsPlayingMedia] = useState(false);
  const [isVideoStageExpanded, setIsVideoStageExpanded] = useState(true);

  // Event Registrations State
  const [eventRegistrations, setEventRegistrations] = useState<EventRegistration[]>(() =>
    StorageService.getEventRegistrations()
  );

  const [globalSearchQuery, setGlobalSearchQuery] = useState('');
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);
  const [activeMeetingForCall, setActiveMeetingForCall] = useState<MeetingRoom | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const setViewMode = (mode: ViewMode) => {
    setViewModeState(mode);
    if (typeof window !== 'undefined') {
      try {
        if (window.location.protocol === 'file:') {
          window.location.hash = mode === 'event' ? '#eventos' : mode === 'landing' ? '#campana' : '';
        } else {
          const nextUrl = mode === 'event' ? '/eventos' : mode === 'landing' ? '/#campana' : '/';
          window.history.pushState({}, '', nextUrl);
        }
      } catch {
        window.location.hash = mode === 'event' ? '#eventos' : mode === 'landing' ? '#campana' : '';
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Sync viewMode with browser back/forward and hash changes
  useEffect(() => {
    const syncFromUrl = () => {
      setViewModeState(detectViewModeFromUrl());
    };
    window.addEventListener('popstate', syncFromUrl);
    window.addEventListener('hashchange', syncFromUrl);
    return () => {
      window.removeEventListener('popstate', syncFromUrl);
      window.removeEventListener('hashchange', syncFromUrl);
    };
  }, []);

  // Sync document title when viewing standalone event page
  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (viewMode === 'event') {
      document.title =
        'Nutrición Espiritual • Charla y Taller a Beneficio | Sábado 9 de Enero — Inscripción';
    } else {
      document.title =
        'Aquí y Ahora • Plataforma Audiovisual de Videos & Podcasts | Proseminario';
    }
  }, [viewMode]);

  const openPortalTab = (tab: ActiveTab) => {
    setActiveTab(tab);
    setViewMode('portal');
  };

  // Initialize data from storage
  useEffect(() => {
    setAvailableUsers(StorageService.getUsers());
    setArticles(StorageService.getArticles());
    setBulletinPosts(StorageService.getPosts());
    setQuestions(StorageService.getQuestions());
    setBooks(StorageService.getBooks());
    setSummaries(StorageService.getSummaries());
    setMeetings(StorageService.getMeetings());
    setAttendanceSessions(StorageService.getAttendanceSessions());
    setFundraiser(StorageService.getFundraiser());
    setImmersionTrip(StorageService.getTrip());
    setClasses(StorageService.getClasses());
    setMediaEpisodes(StorageService.getMediaEpisodes());
    setFavoriteEpisodeIds(StorageService.getFavoriteEpisodeIds());
    setEventRegistrations(StorageService.getEventRegistrations());
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  const setActiveUser = (user: UserProfile) => {
    setActiveUserState(user);
    StorageService.setActiveUser(user);
    showToast(`Sesión cambiada a: ${user.name}`);
  };

  const registerParticipant = (data: {
    name: string;
    locality: string;
    email?: string;
    phone?: string;
    bio?: string;
  }) => {
    const res = StorageService.registerUser(data);
    setAvailableUsers(res.updatedUsers);
    setAttendanceSessions(res.updatedAttendance);
    setActiveUserState(res.user);
    showToast(`¡Bienvenido al Proseminario, ${res.user.name}! Ya figuras en la lista de asistencia.`);
  };

  // Attendance actions
  const updateAttendance = (sessionId: string, userId: string, status: AttendanceStatus, note?: string) => {
    const updated = StorageService.updateUserAttendance(sessionId, userId, status, note);
    setAttendanceSessions(updated);
    showToast('Asistencia actualizada correctamente');
  };

  const addAttendanceSession = (title: string, date: string, type: AttendanceSession['type']) => {
    const newSession: AttendanceSession = {
      id: `att_${Date.now()}`,
      title,
      date,
      type,
      records: availableUsers.map(u => ({ userId: u.id, status: 'presente' }))
    };
    const updated = StorageService.addAttendanceSession(newSession);
    setAttendanceSessions(updated);
    showToast('Nueva fecha de asistencia creada');
  };

  // Fundraiser action
  const addDonation = (donorName: string, amount: number, message?: string, isAnonymous?: boolean) => {
    const updated = StorageService.addDonation({
      donorName: isAnonymous ? 'Donante Anónimo' : donorName,
      amount,
      message,
      isAnonymous
    });
    setFundraiser(updated);
    showToast('¡Aporte registrado! Muchas gracias por el apoyo al viaje');
  };

  // Classes Calendar actions
  const addClass = (clsData: Omit<ProseminarClass, 'id'>) => {
    const newCls: ProseminarClass = {
      ...clsData,
      id: `class_${Date.now()}`
    };
    const updated = StorageService.addClass(newCls);
    setClasses(updated);
    showToast('Nueva clase agregada al calendario');
  };

  const updateClassNote = (classId: string, note: string) => {
    const updated = StorageService.updateClassNote(classId, note);
    setClasses(updated);
    showToast('Nota de clase guardada correctamente');
  };

  // Articles & Priest Letters
  const addArticle = (data: Omit<PriestArticle, 'id' | 'likes' | 'date'>) => {
    const newArt: PriestArticle = {
      ...data,
      id: `art_${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      likes: 1
    };
    const updated = StorageService.addArticle(newArt);
    setArticles(updated);
    showToast('Carta pastoral publicada con éxito');
  };

  const likeArticle = (id: string) => {
    const updated = StorageService.toggleLikeArticle(id);
    setArticles(updated);
    showToast('Agradecimiento registrado');
  };

  const addBulletinPost = (data: Omit<BulletinPost, 'id' | 'author' | 'date' | 'commentsCount'>) => {
    const newPost: BulletinPost = {
      ...data,
      id: `post_${Date.now()}`,
      author: activeUser,
      date: new Date().toISOString().split('T')[0],
      commentsCount: 0
    };
    const updated = StorageService.addPost(newPost);
    setBulletinPosts(updated);
    showToast('Aviso publicado en la cartelera');
  };

  const addQuestion = (qData: { title: string; content: string; category: QuestionPost['category']; tags: string[] }) => {
    const newQ: QuestionPost = {
      id: `q_${Date.now()}`,
      title: qData.title,
      content: qData.content,
      category: qData.category,
      tags: qData.tags,
      author: activeUser,
      date: new Date().toISOString().split('T')[0],
      answers: [],
      resolved: false,
      views: 1
    };
    const updated = StorageService.addQuestion(newQ);
    setQuestions(updated);
    showToast('Tu consulta ha sido enviada al espacio de dudas');
  };

  const addAnswer = (questionId: string, content: string) => {
    const newAns = {
      id: `ans_${Date.now()}`,
      author: activeUser,
      content,
      date: new Date().toISOString().split('T')[0],
      isPriestVerified: activeUser.role === 'sacerdote',
      upvotes: 0
    };
    const updated = StorageService.addAnswer(questionId, newAns);
    setQuestions(updated);
    showToast('Respuesta publicada con éxito');
  };

  const upvoteAnswer = (questionId: string, answerId: string) => {
    const updated = StorageService.upvoteAnswer(questionId, answerId);
    setQuestions(updated);
    showToast('Voto registrado para la respuesta');
  };

  const updateBookStatus = (bookId: string, status: BookResource['readingStatus']) => {
    const updated = StorageService.updateBookStatus(bookId, status);
    setBooks(updated);
    showToast('Estado de lectura actualizado');
  };

  const addBook = (data: Omit<BookResource, 'id'>) => {
    const newBook: BookResource = {
      ...data,
      id: `book_${Date.now()}`
    };
    const updated = StorageService.addBook(newBook);
    setBooks(updated);
    showToast('Nuevo texto de estudio incorporado a la bibliografía');
  };

  const addSummary = (data: {
    title: string;
    theme: string;
    cycleModule: string;
    relatedBookOrLecture?: string;
    content: string;
    keyTakeaways: string[];
    tags: string[];
  }) => {
    const newSum: StudySummary = {
      ...data,
      id: `sum_${Date.now()}`,
      author: activeUser,
      date: new Date().toISOString().split('T')[0],
      downloadsCount: 0,
      likesCount: 0
    };
    const updated = StorageService.addSummary(newSum);
    setSummaries(updated);
    showToast('Resumen de estudio compartido con el proseminario');
  };

  const likeSummary = (id: string) => {
    const updated = StorageService.likeSummary(id);
    setSummaries(updated);
    showToast('¡Agradeciste este resumen!');
  };

  const addMeeting = (data: Omit<MeetingRoom, 'id' | 'host' | 'participantsCount' | 'isLiveNow'>) => {
    const cleanRoomName = data.title.replace(/[^a-zA-Z0-9]/g, '') + '-' + Math.floor(Math.random() * 1000);
    const newMeeting: MeetingRoom = {
      ...data,
      id: `meet_${Date.now()}`,
      host: activeUser,
      participantsCount: 1,
      jitsiRoomName: data.jitsiRoomName || `ProseminarioAquiYAhora-${cleanRoomName}`,
      isLiveNow: false
    };
    const updated = StorageService.addMeeting(newMeeting);
    setMeetings(updated);
    showToast('Encuentro programado en el calendario de salas');
  };

  const joinMeeting = (id: string) => {
    const target = meetings.find(m => m.id === id);
    if (target) {
      const updated = StorageService.joinMeeting(id);
      setMeetings(updated);
      setActiveMeetingForCall(target);
    }
  };

  // Streaming Channel Actions
  const playEpisode = (episode: MediaEpisode, expandVideo = true) => {
    if (currentEpisode?.id === episode.id) {
      setIsPlayingMedia(prev => !prev);
      return;
    }
    const updated = StorageService.incrementEpisodePlay(episode.id);
    setMediaEpisodes(updated);
    const refreshed = updated.find(e => e.id === episode.id) || episode;
    setCurrentEpisode(refreshed);
    setIsPlayingMedia(true);
    if (episode.format === 'video' && expandVideo) {
      setIsVideoStageExpanded(true);
    }
  };

  const togglePlayPauseMedia = () => {
    if (!currentEpisode && mediaEpisodes.length > 0) {
      playEpisode(mediaEpisodes[0]);
      return;
    }
    setIsPlayingMedia(prev => !prev);
  };

  const playNextEpisode = () => {
    if (mediaEpisodes.length === 0) return;
    if (!currentEpisode) {
      playEpisode(mediaEpisodes[0]);
      return;
    }
    const idx = mediaEpisodes.findIndex(e => e.id === currentEpisode.id);
    const next = mediaEpisodes[(idx + 1) % mediaEpisodes.length];
    playEpisode(next, false);
  };

  const playPreviousEpisode = () => {
    if (mediaEpisodes.length === 0) return;
    if (!currentEpisode) {
      playEpisode(mediaEpisodes[0]);
      return;
    }
    const idx = mediaEpisodes.findIndex(e => e.id === currentEpisode.id);
    const prev = mediaEpisodes[(idx - 1 + mediaEpisodes.length) % mediaEpisodes.length];
    playEpisode(prev, false);
  };

  const closeMediaPlayer = () => {
    setIsPlayingMedia(false);
    setCurrentEpisode(null);
  };

  const toggleFavoriteEpisode = (episodeId: string) => {
    const res = StorageService.toggleFavoriteEpisode(episodeId);
    setFavoriteEpisodeIds(res.favorites);
    setMediaEpisodes(res.episodes);
    if (currentEpisode?.id === episodeId) {
      const updatedCurrent = res.episodes.find(e => e.id === episodeId);
      if (updatedCurrent) setCurrentEpisode(updatedCurrent);
    }
    const added = res.favorites.includes(episodeId);
    showToast(added ? 'Guardado en Tu Biblioteca Espiritual' : 'Quitado de favoritos');
  };

  const addMediaEpisode = (
    data: Omit<MediaEpisode, 'id' | 'publishedDate' | 'playsCount' | 'likesCount'>
  ) => {
    const newEp: MediaEpisode = {
      ...data,
      id: `ep_${Date.now()}`,
      publishedDate: new Date().toISOString().split('T')[0],
      playsCount: 1,
      likesCount: 1
    };
    const updated = StorageService.addMediaEpisode(newEp);
    setMediaEpisodes(updated);
    setCurrentEpisode(newEp);
    setIsPlayingMedia(true);
    showToast(`Episodio «${newEp.title}» publicado en el canal`);
  };

  const addEventRegistration = (reg: EventRegistration) => {
    const updated = StorageService.addEventRegistration(reg);
    setEventRegistrations(updated);
    showToast(`¡Inscripción confirmada! Pase ${reg.code} generado para ${reg.fullName}.`);
  };

  const toggleEventCheckIn = (id: string) => {
    const updated = StorageService.toggleEventCheckIn(id);
    setEventRegistrations(updated);
    const target = updated.find(r => r.id === id);
    if (target) {
      showToast(
        target.checkedIn
          ? `${target.fullName} acreditado/a en puerta.`
          : `Se quitó la acreditación de ${target.fullName}.`
      );
    }
  };

  const deleteEventRegistration = (id: string) => {
    const updated = StorageService.deleteEventRegistration(id);
    setEventRegistrations(updated);
    showToast('Inscripción eliminada del listado.');
  };

  const resetData = () => {
    StorageService.resetAll();
    window.location.reload();
  };

  return (
    <AppContext.Provider
      value={{
        viewMode,
        setViewMode,
        openPortalTab,
        activeTab,
        setActiveTab,
        activeUser,
        setActiveUser,
        availableUsers,
        registerParticipant,
        isPriest,
        isAuthModalOpen,
        setIsAuthModalOpen,
        liturgicalInfo,
        immersionTrip,
        classes,
        addClass,
        updateClassNote,
        attendanceSessions,
        updateAttendance,
        addAttendanceSession,
        fundraiser,
        addDonation,
        articles,
        likeArticle,
        addArticle,
        bulletinPosts,
        addBulletinPost,
        questions,
        addQuestion,
        addAnswer,
        upvoteAnswer,
        books,
        updateBookStatus,
        addBook,
        summaries,
        addSummary,
        likeSummary,
        meetings,
        addMeeting,
        joinMeeting,
        mediaEpisodes,
        mediaPlaylists,
        favoriteEpisodeIds,
        currentEpisode,
        isPlayingMedia,
        isVideoStageExpanded,
        setIsVideoStageExpanded,
        playEpisode,
        togglePlayPauseMedia,
        playNextEpisode,
        playPreviousEpisode,
        closeMediaPlayer,
        toggleFavoriteEpisode,
        addMediaEpisode,
        eventRegistrations,
        addEventRegistration,
        toggleEventCheckIn,
        deleteEventRegistration,
        globalSearchQuery,
        setGlobalSearchQuery,
        isSearchModalOpen,
        setIsSearchModalOpen,
        activeMeetingForCall,
        setActiveMeetingForCall,
        resetData,
        toastMessage,
        showToast
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
