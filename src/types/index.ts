export type UserRole = 'estudiante' | 'sacerdote' | 'coordinador' | 'invitado';

export interface UserProfile {
  id: string;
  name: string;
  role: UserRole;
  avatar: string;
  locality: string;
  generation: string; // e.g. "Cohorte 2026", "Sacerdote Coordinador", etc.
  bio?: string;
  phone?: string;
  email?: string;
  priestRole?: 'coordinador' | 'consejero';
}

export type LiturgicalSeason = 
  | 'adviento' 
  | 'navidad' 
  | 'epifania' 
  | 'pasion' 
  | 'pascua' 
  | 'ascension' 
  | 'pentecostes' 
  | 'trinidad' 
  | 'san_juan' 
  | 'micael';

export interface LiturgicalInfo {
  season: LiturgicalSeason;
  name: string;
  colorName: string;
  colorHex: string;
  secondaryColor: string;
  textColor: string;
  motto: string;
  periodDescription: string;
  festivityDateRange: string;
}

export interface PriestArticle {
  id: string;
  title: string;
  subtitle?: string;
  authorName: string;
  authorTitle: string; // e.g. "Sacerdote de la Comunidad de Cristianos"
  authorAvatar: string;
  date: string;
  seasonTag?: LiturgicalSeason;
  category: 'pastoral' | 'sacramental' | 'proseminario' | 'sinodo';
  content: string;
  readingTimeMinutes: number;
  highlightQuote?: string;
  likes: number;
  pinned?: boolean;
}

export interface BulletinPost {
  id: string;
  title: string;
  content: string;
  category: 'anuncio' | 'encuentro' | 'alojamiento_viaje' | 'oracion_pensamiento' | 'iniciativa';
  author: UserProfile;
  date: string;
  city?: string;
  urgency?: 'normal' | 'alta';
  contactEmailOrPhone?: string;
  commentsCount: number;
}

export interface QuestionAnswer {
  id: string;
  author: UserProfile;
  content: string;
  date: string;
  isPriestVerified?: boolean;
  upvotes: number;
}

export interface QuestionPost {
  id: string;
  title: string;
  content: string;
  category: 'sacramentos' | 'cristologia' | 'vida_interior' | 'estudio_antroposofico' | 'organizacion_proseminario';
  tags: string[];
  author: UserProfile;
  date: string;
  answers: QuestionAnswer[];
  resolved: boolean;
  views: number;
}

export interface BookResource {
  id: string;
  title: string;
  author: string; // e.g., "Rudolf Steiner", "Friedrich Rittelmeyer", "Emil Bock"
  category: 'cristologia' | 'evangelios' | 'liturgia' | 'antroposofia_general' | 'vida_meditativa';
  description: string;
  coverImage?: string;
  recommendedFor: string;
  pageCount?: number;
  pdfUrl?: string;
  audioUrl?: string;
  essentialQuotes: string[];
  readingStatus?: 'pendiente' | 'leyendo' | 'completado';
}

export interface StudySummary {
  id: string;
  title: string;
  theme: string;
  author: UserProfile;
  date: string;
  relatedBookOrLecture?: string;
  cycleModule: string;
  content: string;
  keyTakeaways: string[];
  tags: string[];
  downloadsCount: number;
  likesCount: number;
}

export interface MeetingRoom {
  id: string;
  title: string;
  description: string;
  host: UserProfile;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  durationMinutes: number;
  modality: 'virtual' | 'hibrido' | 'presencial';
  locationOrPlatform: string;
  jitsiRoomName?: string;
  topicCategory: 'lectura_evangelio' | 'conversacion_libre' | 'repaso_conferencias' | 'practica_habla';
  participantsCount: number;
  maxParticipants?: number;
  isLiveNow?: boolean;
}

export interface ProseminarModuleInfo {
  id: string;
  number: number;
  title: string;
  period: string;
  description: string;
  essentialThemes: string[];
  assignedPriest: string;
}

/* --- Nuevos Sistemas Solicitados --- */

// 1. Sistema de Asistencia
export type AttendanceStatus = 'presente' | 'ausente' | 'justificado';

export interface AttendanceRecordItem {
  userId: string;
  status: AttendanceStatus;
  note?: string;
}

export interface AttendanceSession {
  id: string;
  date: string; // YYYY-MM-DD
  title: string;
  type: 'clase' | 'circulo' | 'encuentro' | 'retiro' | 'taller';
  records: AttendanceRecordItem[];
}

// 2. Sistema de Recaudación y Fondo Comunitario
export interface ContributionDonation {
  id: string;
  donorName: string;
  amount: number;
  date: string;
  message?: string;
  isAnonymous?: boolean;
}

export interface FundraiserCampaign {
  title: string;
  subtitle: string;
  goalAmount: number;
  currentAmount: number;
  currency: string;
  videoUrl: string;
  videoThumbnail: string;
  videoTitle: string;
  videoDescription: string;
  aliasCbu: string;
  cbuNumber: string;
  titular: string;
  banco: string;
  cbuUsd?: string;
  aliasUsd?: string;
  paypalEmail?: string;
  receiptPhone?: string;
  receiptContact?: string;
  mercadoPagoLink?: string;
  breakdown: {
    label: string;
    amount: number;
    description: string;
  }[];
  contributions: ContributionDonation[];
}

// 3. Viaje de Inmersión (Granja Épicos, Exaltación de la Cruz)
export interface ImmersionTrip {
  title: string;
  datesText: string; // "11 al 20 de Enero"
  startDate: string;
  endDate: string;
  locationName: string; // "Granja Épicos"
  locationZone: string; // "Exaltación de la Cruz, Buenos Aires"
  addressDetails: string;
  mapEmbedUrl: string;
  googleMapsLink: string;
  description: string;
  objectives: string[];
  dailyRhythm: {
    time: string;
    activity: string;
    detail: string;
  }[];
  whatToBring: string[];
  coordinatorName: string;
  coordinatorContact: string;
}

// 4. Calendario de Clases (Pasadas y Porvenir)
export interface ProseminarClass {
  id: string;
  title: string;
  moduleNumber: number;
  moduleTitle: string; // e.g. "Módulo 2: Los Cuatro Evangelios"
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  durationMinutes: number;
  assignedPriest: UserProfile; // Sacerdote a cargo
  status: 'pasada' | 'proxima' | 'en_curso';
  syllabus: string[]; // Temario estructurado
  requiredReading?: string; // Lecturas previas requeridas
  modality: 'virtual' | 'presencial' | 'hibrido';
  locationOrLink?: string;
  recordingUrl?: string; // Para clases pasadas
  summaryNote?: string; // Síntesis o apuntes
}

// 5. Canal de Transmisión de Video & Audio (Estilo Spotify)
export type MediaCategory =
  | 'vida_cotidiana'
  | 'meditacion_ritmo'
  | 'evangelio_vivo'
  | 'tierra_comunidad'
  | 'conversaciones';

export type MediaFormat = 'audio' | 'video';

export interface MediaEpisode {
  id: string;
  title: string;
  subtitle: string;
  author: string;
  authorRole: string;
  authorAvatar?: string;
  authorBio?: string;
  currentProjectOrActivity?: string; // Lo que el autor y el grupo están haciendo actualmente
  category: MediaCategory;
  format: MediaFormat;
  durationSeconds: number;
  durationLabel: string; // e.g. "12:40"
  coverImage: string;
  mediaUrl: string; // Direct MP3/MP4, YouTube, or Google Drive preview/file URL
  sourceType?: 'direct' | 'youtube' | 'drive' | 'ambient';
  ambientPreset?: 'amanecer' | 'campana_altar' | 'tierra_viva' | 'retrospectiva';
  description: string;
  dailyPracticePrompt?: string; // Práctica concreta para llevar a la vida cotidiana
  transcriptOrNotes?: string;
  publishedDate: string;
  playsCount: number;
  likesCount: number;
  featured?: boolean;
  tags: string[];
}

export interface MediaPlaylist {
  id: string;
  title: string;
  subtitle: string;
  coverGradient: string;
  categoryFilter?: MediaCategory;
  episodeIds?: string[];
}

// 6. Encuentro Abierto: Nutrición Espiritual (Inscripción estilo Eventbrite)
export type EventTicketTier = 'sugerido' | 'solidario_mayor' | 'fraterno_abierto';

export type EventPaymentMethod = 'transferencia' | 'efectivo_sede' | 'sin_cargo';

export interface EventRegistration {
  id: string;
  code: string;
  fullName: string;
  email: string;
  phone: string;
  quantity: number;
  companions?: string;
  ticketTier: EventTicketTier;
  unitAmount: number;
  totalAmount: number;
  paymentMethod: EventPaymentMethod;
  dietaryNote?: string;
  referralSource?: string;
  registeredAt: string;
  checkedIn: boolean;
  checkedInAt?: string;
}
