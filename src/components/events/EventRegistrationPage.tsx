import React, { useMemo, useState } from 'react';
import {
  Calendar,
  Check,
  ChevronDown,
  Clock,
  Copy,
  Download,
  ExternalLink,
  FileSpreadsheet,
  Heart,
  Leaf,
  MapPin,
  MessageCircle,
  Minus,
  Plus,
  Share2,
  Sparkles,
  Sprout,
  Ticket,
  Users,
  ZoomIn
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { EventRegistration, EventTicketTier } from '../../types';
import { Modal } from '../common/Modal';
import { EventCheckoutModal } from './EventCheckoutModal';
import { EventOrganizersModal } from './EventOrganizersModal';
import {
  buildEventShareText,
  downloadEventIcs,
  EVENT_DETAILS,
  formatArs
} from './eventUtils';

const HIGHER_SUGGESTIONS = [25000, 30000, 40000, 50000];

const FAQ_ITEMS = [
  {
    q: '¿Qué pasa si en este momento no puedo abonar el aporte sugerido?',
    a: 'La contribución de $21.000 es fraterna y no excluyente: que lo económico no sea un impedimento. Podés seleccionar la opción «Entrada Fraterna Abierta ($0 / A voluntad)» y asistir igualmente con todo el cariño de la comunidad.'
  },
  {
    q: '¿Qué incluye la jornada?',
    a: 'El encuentro incluye el ciclo completo de charlas y taller junto a Alex von Foerster y Juan Martín Richter, además de un jugo verde natural para compartir durante la tarde.'
  },
  {
    q: '¿A dónde se destina lo recaudado?',
    a: 'El evento es organizado por estudiantes del Proseminario Latinoamericano y el 100% de lo recaudado es a beneficio de su viaje de inmersión.'
  },
  {
    q: '¿Puedo anotar a familiares o amigos en el mismo registro?',
    a: 'Sí, en el selector de entradas podés elegir hasta 6 lugares en una misma inscripción e indicar los nombres de tus acompañantes al confirmar.'
  },
  {
    q: '¿Necesito experiencia previa en biodinámica, permacultura o teología?',
    a: 'No, es una jornada abierta para todo público. Solo se requiere inscripción previa para organizar el espacio y los jugos verdes.'
  }
];

export const EventRegistrationPage: React.FC = () => {
  const {
    showToast,
    eventRegistrations,
    addEventRegistration
  } = useApp();

  // Ticket selector state
  const [ticketTier, setTicketTier] = useState<EventTicketTier>('sugerido');
  const [higherAmount, setHigherAmount] = useState<number>(30000);
  const [freeAmount, setFreeAmount] = useState<number>(0);
  const [quantity, setQuantity] = useState<number>(1);

  // Modals state
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [viewPassReg, setViewPassReg] = useState<EventRegistration | null>(null);
  const [isOrganizersOpen, setIsOrganizersOpen] = useState(false);
  const [isFlyerLightboxOpen, setIsFlyerLightboxOpen] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);

  // UI state
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [showBankDetails, setShowBankDetails] = useState(false);

  const unitAmount = useMemo(() => {
    if (ticketTier === 'sugerido') return EVENT_DETAILS.suggestedAmount;
    if (ticketTier === 'solidario_mayor') return Math.max(21000, higherAmount || 25000);
    return Math.max(0, freeAmount || 0);
  }, [ticketTier, higherAmount, freeAmount]);

  const totalAmount = unitAmount * quantity;

  const registrationUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/eventos`
      : 'https://proseminario.online/eventos';

  const handleConfirmRegistration = async (reg: EventRegistration): Promise<{ synced: boolean }> => {
    let synced = false;
    try {
      const res = await fetch('/api/registrations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(reg)
      });
      if (res.ok) {
        synced = true;
      } else {
        console.error('POST /api/registrations returned status:', res.status);
      }
    } catch (err) {
      console.error('Failed syncing registration to cloud:', err);
    }
    addEventRegistration(reg);
    return { synced };
  };

  const shareText = useMemo(() => buildEventShareText(registrationUrl), [registrationUrl]);

  const handleCopy = (text: string, label: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedField(label);
    showToast(`Copiado: ${label}`);
    setTimeout(() => setCopiedField(null), 2400);
  };

  const scrollToTickets = () => {
    const el = document.getElementById('entradas');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleOpenCheckout = () => {
    setViewPassReg(null);
    setIsCheckoutOpen(true);
  };

  const handleViewLatestPass = () => {
    if (eventRegistrations.length > 0) {
      setViewPassReg(eventRegistrations[0]);
      setIsCheckoutOpen(true);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF5EA] text-[#2B2118] font-sans selection:bg-[#4A1D5E]/20 selection:text-[#4A1D5E] pb-20 lg:pb-0">
      {/* 1. STICKY NAVBAR (Closed standalone event site — no links to main portal) */}
      <header className="sticky top-0 z-40 bg-[#FAF5EA]/92 backdrop-blur-md border-b border-[#E5D7C0]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center gap-2.5 min-w-0 cursor-pointer text-left"
          >
            <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#4A1D5E] to-[#2E5526] text-white flex items-center justify-center shrink-0 shadow-xs">
              <Sprout className="w-4 h-4 text-[#F0D496]" />
            </span>
            <span className="font-serif-sacred font-bold text-lg sm:text-xl text-[#4A1D5E] leading-none truncate">
              {EVENT_DETAILS.title}
            </span>
            <span className="hidden sm:inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#2E5526]/10 text-[#2E5526] shrink-0">
              9 Ene
            </span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsShareModalOpen(true)}
              className="px-3 py-1.5 rounded-xl border border-[#DECFAF] bg-white hover:bg-stone-50 text-xs font-semibold text-stone-700 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5 text-[#2E5526]" />
              <span className="hidden sm:inline">Compartir</span>
            </button>

            <button
              type="button"
              onClick={scrollToTickets}
              className="px-3.5 sm:px-4 py-2 rounded-xl bg-[#4A1D5E] hover:bg-[#3B154C] text-white text-xs sm:text-sm font-bold shadow-sm transition-colors inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Ticket className="w-4 h-4 text-[#F0D496]" />
              <span>Reservar lugar</span>
            </button>
          </div>
        </div>
      </header>

      {/* 2. EVENTBRITE HERO SECTION */}
      <section className="relative overflow-hidden border-b border-[#E5D7C0] bg-gradient-to-br from-[#F7EEDB] via-[#FAF5EA] to-[#EDF2E8]">
        {/* Soft watercolor ambient glows echoing the flyer */}
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-[#C8963E]/12 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-12 right-0 w-[28rem] h-[28rem] bg-[#4A1D5E]/8 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 left-1/3 w-96 h-96 bg-[#2E5526]/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left: Flyer Card */}
            <div className="lg:col-span-5 flex flex-col items-center">
              <div className="w-full max-w-sm relative group">
                <button
                  type="button"
                  onClick={() => setIsFlyerLightboxOpen(true)}
                  className="block w-full rounded-3xl overflow-hidden shadow-2xl border-4 border-white/90 ring-1 ring-[#C8963E]/30 cursor-zoom-in transition-transform duration-300 group-hover:scale-[1.01]"
                  aria-label="Ampliar flyer del evento"
                >
                  <img
                    src={EVENT_DETAILS.flyerSrc}
                    alt="Flyer oficial Nutrición Espiritual — Ciclo de Charlas y Taller"
                    className="w-full h-auto object-cover block"
                  />
                  <span className="absolute top-3 right-3 px-2.5 py-1.5 rounded-full bg-black/65 backdrop-blur-xs text-white text-[11px] font-semibold inline-flex items-center gap-1 opacity-90 group-hover:opacity-100 transition-opacity">
                    <ZoomIn className="w-3.5 h-3.5" />
                    <span>Ampliar</span>
                  </span>
                </button>
              </div>
              <a
                href={EVENT_DETAILS.flyerDownloadHref}
                download="flyer-nutricion-espiritual-9-enero.jpg"
                className="mt-3 text-xs font-semibold text-[#2E5526] hover:text-[#1F3C19] inline-flex items-center gap-1.5 hover:underline"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Descargar flyer en alta calidad</span>
              </a>
            </div>

            {/* Right: Event Details Hero Copy */}
            <div className="lg:col-span-7 space-y-5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#2E5526] text-white text-[11px] font-bold uppercase tracking-wider shadow-2xs">
                  <Sprout className="w-3.5 h-3.5 text-[#CFE8CA]" />
                  <span>Jornada abierta</span>
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/90 border border-[#DECFAF] text-[#4A1D5E] text-[11px] font-bold uppercase tracking-wider">
                  <Sparkles className="w-3.5 h-3.5 text-[#C8963E]" />
                  <span>Con inscripción previa</span>
                </span>
              </div>

              <div>
                <p className="text-xs sm:text-sm font-bold uppercase tracking-[0.14em] text-[#4A1D5E] mb-1.5">
                  {EVENT_DETAILS.eyebrow}
                </p>
                <h1 className="font-serif-sacred font-bold text-4xl sm:text-6xl text-[#4A1D5E] tracking-tight leading-[0.98]">
                  {EVENT_DETAILS.title.toUpperCase()}
                </h1>
                <p className="font-serif-sacred italic text-2xl sm:text-3xl text-[#2E5526] mt-1.5">
                  {EVENT_DETAILS.subtitle}
                </p>
                <p className="text-sm sm:text-base text-stone-700 mt-3 max-w-2xl leading-relaxed">
                  {EVENT_DETAILS.benefitText} Un encuentro abierto para compartir saberes sobre
                  alimentación consciente, agricultura biodinámica y espiritualidad en la vida
                  cotidiana.
                </p>
              </div>

              {/* 4 Key Metadata Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="rounded-2xl bg-white/90 border border-[#E5D7C0] p-3.5 flex items-center gap-3 shadow-2xs">
                  <div className="w-10 h-10 rounded-xl bg-[#4A1D5E]/10 text-[#4A1D5E] flex items-center justify-center shrink-0">
                    <Calendar className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500 block">
                      Fecha
                    </span>
                    <span className="text-sm font-bold text-[#2B2118]">
                      {EVENT_DETAILS.dateShort}
                    </span>
                  </div>
                </div>

                <div className="rounded-2xl bg-white/90 border border-[#E5D7C0] p-3.5 flex items-center gap-3 shadow-2xs">
                  <div className="w-10 h-10 rounded-xl bg-[#4A1D5E]/10 text-[#4A1D5E] flex items-center justify-center shrink-0">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500 block">
                      Horario
                    </span>
                    <span className="text-sm font-bold text-[#2B2118]">
                      {EVENT_DETAILS.timeLabel}
                    </span>
                  </div>
                </div>

                <div className="rounded-2xl bg-white/90 border border-[#E5D7C0] p-3.5 flex items-center gap-3 shadow-2xs">
                  <div className="w-10 h-10 rounded-xl bg-[#2E5526]/10 text-[#2E5526] flex items-center justify-center shrink-0">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500 block">
                      Sede
                    </span>
                    <span className="text-sm font-bold text-[#2B2118] block leading-snug">
                      {EVENT_DETAILS.venueName}
                    </span>
                  </div>
                </div>

                <div className="rounded-2xl bg-white/90 border border-[#E5D7C0] p-3.5 flex items-center gap-3 shadow-2xs">
                  <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
                    <Leaf className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500 block">
                      Aporte sugerido
                    </span>
                    <span className="text-sm font-bold text-[#2B2118]">
                      {formatArs(EVENT_DETAILS.suggestedAmount)}{' '}
                      <span className="text-xs font-semibold text-[#2E5526]">
                        • {EVENT_DETAILS.includedPerk}
                      </span>
                    </span>
                  </div>
                </div>
              </div>

              {/* Hero Actions */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={scrollToTickets}
                  className="px-6 py-3.5 rounded-2xl bg-[#4A1D5E] hover:bg-[#3B154C] text-white text-sm font-bold shadow-lg shadow-[#4A1D5E]/20 transition-all inline-flex items-center gap-2 cursor-pointer"
                >
                  <Ticket className="w-4 h-4 text-[#F0D496]" />
                  <span>Anotarme ahora</span>
                </button>

                <button
                  type="button"
                  onClick={downloadEventIcs}
                  className="px-4 py-3.5 rounded-2xl bg-white hover:bg-stone-50 border border-[#DECFAF] text-[#2B2118] text-sm font-semibold transition-colors inline-flex items-center gap-2 cursor-pointer"
                >
                  <Calendar className="w-4 h-4 text-[#2E5526]" />
                  <span>Agregar al calendario</span>
                </button>

                <a
                  href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="px-4 py-3.5 rounded-2xl bg-[#25D366]/12 hover:bg-[#25D366]/20 border border-[#25D366]/35 text-[#177A3B] text-sm font-semibold transition-colors inline-flex items-center gap-2"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Invitar por WhatsApp</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. MAIN 2-COLUMN EVENTBRITE BODY */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* LEFT COLUMN: Description, Speakers, Contribution, Location, FAQ */}
          <div className="lg:col-span-7 space-y-12 order-2 lg:order-1">
            {/* Acerca del encuentro */}
            <section className="space-y-4">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#2E5526]">
                <Leaf className="w-4 h-4" />
                <span>Acerca del encuentro</span>
              </div>
              <h2 className="font-serif-sacred font-bold text-3xl sm:text-4xl text-[#2B2118] leading-tight">
                Una tarde de charlas, taller y nutrición integral
              </h2>
              <div className="space-y-3 text-sm sm:text-[15px] text-stone-700 leading-relaxed">
                <p>
                  Te invitamos a sumarte a <strong>Nutrición Espiritual</strong>, un ciclo de charlas
                  y taller abierto a toda la comunidad en la sede de la{' '}
                  <strong>Sociedad Antroposófica en Buenos Aires</strong>.
                </p>
                <p>
                  Este encuentro es organizado por los estudiantes del{' '}
                  <strong>Proseminario Latinoamericano de la Comunidad de Cristianos</strong> a
                  beneficio de su viaje de inmersión. Será una oportunidad para encontrarnos,
                  escuchar miradas complementarias sobre el alimento vivo, la tierra y el espíritu,
                  y compartir juntos un jugo verde natural.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                {[
                  {
                    title: 'Ciclo de charlas',
                    desc: 'Con Alex von Foerster y Juan Martín Richter (AABDA).'
                  },
                  {
                    title: 'Taller vivencial',
                    desc: 'Puentes concretos entre alimentación, tierra y vida cotidiana.'
                  },
                  {
                    title: 'Incluye jugo verde',
                    desc: 'Preparación natural para compartir durante la jornada.'
                  },
                  {
                    title: 'A beneficio del Proseminario',
                    desc: 'Cada aporte acompaña el viaje de inmersión de los estudiantes.'
                  }
                ].map(item => (
                  <div
                    key={item.title}
                    className="rounded-2xl bg-white border border-[#E6DAC3] p-4 space-y-1 shadow-2xs"
                  >
                    <h3 className="font-bold text-sm text-[#4A1D5E]">{item.title}</h3>
                    <p className="text-xs text-stone-600 leading-relaxed">{item.desc}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* Expositores */}
            <section className="space-y-5">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#4A1D5E]">
                <Users className="w-4 h-4" />
                <span>Expositores invitados</span>
              </div>
              <h2 className="font-serif-sacred font-bold text-3xl sm:text-4xl text-[#2B2118] leading-tight">
                Quiénes nos acompañan
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {EVENT_DETAILS.speakers.map(speaker => (
                  <article
                    key={speaker.id}
                    className="rounded-3xl bg-white border border-[#E6DAC3] p-6 shadow-sm flex flex-col items-center text-center space-y-4"
                  >
                    <div className="w-32 h-32 rounded-full p-1 bg-gradient-to-br from-[#4A1D5E] via-[#C8963E] to-[#2E5526] shadow-md">
                      <img
                        src={speaker.photo}
                        alt={speaker.name}
                        className="w-full h-full rounded-full object-cover bg-white block"
                      />
                    </div>
                    <div className="space-y-1">
                      <h3 className="font-serif-sacred font-bold text-2xl text-[#2B2118]">
                        {speaker.name}
                      </h3>
                      <p className="text-xs font-bold text-[#2E5526] leading-snug">
                        {speaker.role}
                      </p>
                    </div>
                    <p className="text-xs text-stone-600 leading-relaxed flex-1">{speaker.bio}</p>
                    <div className="flex flex-wrap justify-center gap-1.5 pt-1">
                      {speaker.topics.map(topic => (
                        <span
                          key={topic}
                          className="text-[10px] font-semibold px-2.5 py-1 rounded-full bg-[#FAF5EA] border border-[#E5D7C0] text-[#4A1D5E]"
                        >
                          {topic}
                        </span>
                      ))}
                    </div>
                  </article>
                ))}
              </div>
            </section>

            {/* Contribución Fraterna y No Excluyente */}
            <section className="rounded-3xl bg-gradient-to-br from-[#4A1D5E] via-[#512066] to-[#3B154C] text-white p-6 sm:p-8 shadow-xl space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-widest text-[#F0D496] inline-flex items-center gap-1.5">
                    <Heart className="w-3.5 h-3.5 fill-[#F0D496]" />
                    <span>Contribución fraterna</span>
                  </span>
                  <h2 className="font-serif-sacred font-bold text-3xl sm:text-4xl mt-1">
                    Aporte sugerido: {formatArs(EVENT_DETAILS.suggestedAmount)}
                  </h2>
                </div>
                <span className="self-start sm:self-center px-3.5 py-1.5 rounded-full bg-[#2E5526] border border-white/20 text-xs font-bold text-white shrink-0">
                  {EVENT_DETAILS.includedPerk}
                </span>
              </div>

              <p className="text-sm sm:text-base text-white/92 font-serif leading-relaxed border-l-2 border-[#E6C27A] pl-4">
                {EVENT_DETAILS.fraternalText}
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setShowBankDetails(prev => !prev)}
                  className="px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-xs font-bold text-white inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <span>{showBankDetails ? 'Ocultar datos bancarios' : 'Ver datos para transferir'}</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform ${showBankDetails ? 'rotate-180' : ''}`}
                  />
                </button>
                <span className="text-xs text-white/75">
                  También podés abonar en efectivo al llegar a la sede.
                </span>
              </div>

              {showBankDetails && (
                <div className="rounded-2xl bg-white/10 backdrop-blur-xs border border-white/20 p-4 space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="bg-black/20 rounded-xl p-3 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <span className="text-[10px] uppercase tracking-wider text-white/70 block">
                          Alias
                        </span>
                        <span className="font-mono font-bold text-white truncate block">
                          {EVENT_DETAILS.bank.alias}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopy(EVENT_DETAILS.bank.alias, 'Alias')}
                        className="px-2.5 py-1.5 rounded-lg bg-white text-[#4A1D5E] font-bold inline-flex items-center gap-1 shrink-0 cursor-pointer"
                      >
                        {copiedField === 'Alias' ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                        <span>{copiedField === 'Alias' ? 'Copiado' : 'Copiar'}</span>
                      </button>
                    </div>

                    <div className="bg-black/20 rounded-xl p-3 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <span className="text-[10px] uppercase tracking-wider text-white/70 block">
                          CBU
                        </span>
                        <span className="font-mono font-bold text-white truncate block">
                          {EVENT_DETAILS.bank.cbu}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopy(EVENT_DETAILS.bank.cbu, 'CBU')}
                        className="px-2.5 py-1.5 rounded-lg bg-white text-[#4A1D5E] font-bold inline-flex items-center gap-1 shrink-0 cursor-pointer"
                      >
                        {copiedField === 'CBU' ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                        <span>{copiedField === 'CBU' ? 'Copiado' : 'Copiar'}</span>
                      </button>
                    </div>
                  </div>
                  <p className="text-[11px] text-white/85">
                    Banco: <strong>{EVENT_DETAILS.bank.banco}</strong> • Titular:{' '}
                    <strong>{EVENT_DETAILS.bank.titular}</strong>. Enviar comprobante a{' '}
                    {EVENT_DETAILS.contact.name} ({EVENT_DETAILS.contact.displayPhone}).
                  </p>
                </div>
              )}
            </section>

            {/* Ubicación y Sede */}
            <section className="space-y-4">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#2E5526]">
                <MapPin className="w-4 h-4" />
                <span>Ubicación y Sede</span>
              </div>
              <div className="rounded-3xl bg-white border border-[#E6DAC3] overflow-hidden shadow-sm">
                <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#EFE5D4]">
                  <div>
                    <h3 className="font-serif-sacred font-bold text-2xl text-[#2B2118]">
                      {EVENT_DETAILS.venueName}
                    </h3>
                    <p className="text-sm text-stone-600 mt-0.5">{EVENT_DETAILS.venueAddress}</p>
                    <p className="text-xs font-semibold text-[#2E5526] mt-1">
                      {EVENT_DETAILS.dateShort} • {EVENT_DETAILS.timeLabel} • Jornada abierta
                    </p>
                  </div>
                  <a
                    href={EVENT_DETAILS.googleMapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="px-4 py-2.5 rounded-xl bg-[#2E5526] hover:bg-[#24441D] text-white text-xs font-bold inline-flex items-center gap-1.5 shrink-0 transition-colors self-start sm:self-center"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Abrir en Google Maps</span>
                  </a>
                </div>
                <div className="w-full h-64 bg-stone-100">
                  <iframe
                    title="Mapa de la Sociedad Antroposófica en Buenos Aires"
                    src={EVENT_DETAILS.mapEmbedUrl}
                    className="w-full h-full border-0"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>
              </div>
            </section>

            {/* Preguntas frecuentes */}
            <section className="space-y-4">
              <h2 className="font-serif-sacred font-bold text-3xl text-[#2B2118]">
                Preguntas frecuentes
              </h2>
              <div className="space-y-2.5">
                {FAQ_ITEMS.map((item, idx) => {
                  const isOpen = openFaq === idx;
                  return (
                    <div
                      key={item.q}
                      className="rounded-2xl bg-white border border-[#E6DAC3] overflow-hidden"
                    >
                      <button
                        type="button"
                        onClick={() => setOpenFaq(isOpen ? null : idx)}
                        className="w-full px-5 py-4 text-left flex items-center justify-between gap-3 cursor-pointer"
                      >
                        <span className="text-sm font-bold text-[#2B2118]">{item.q}</span>
                        <ChevronDown
                          className={`w-4 h-4 text-[#4A1D5E] shrink-0 transition-transform ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <div className="px-5 pb-4 text-xs sm:text-sm text-stone-600 leading-relaxed border-t border-[#F4ECE0] pt-3">
                          {item.a}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Dudas y consultas (Merlín Molins) */}
            <section className="rounded-3xl bg-white border border-[#E6DAC3] p-6 sm:p-7 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-5">
              <div className="space-y-1.5">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-[#2E5526]">
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>¿Tenés dudas o consultas?</span>
                </span>
                <h2 className="font-serif-sacred font-bold text-2xl sm:text-3xl text-[#2B2118]">
                  Escribile a {EVENT_DETAILS.contact.name}
                </h2>
                <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                  Si tenés preguntas sobre el encuentro, el aporte o tu inscripción, podés
                  comunicarte directamente por WhatsApp al{' '}
                  <strong className="text-[#2B2118]">{EVENT_DETAILS.contact.displayPhone}</strong>.
                </p>
              </div>

              <a
                href={`https://wa.me/${EVENT_DETAILS.contact.rawPhone}?text=${encodeURIComponent(
                  'Hola Merlín, tengo una consulta sobre el encuentro Nutrición Espiritual (Sábado 9 de enero).'
                )}`}
                target="_blank"
                rel="noreferrer"
                className="px-5 py-3.5 rounded-2xl bg-[#25D366] hover:bg-[#1FB858] text-white text-sm font-bold shadow-sm transition-colors inline-flex items-center justify-center gap-2 shrink-0"
              >
                <MessageCircle className="w-4 h-4 fill-white" />
                <span>Consultar por WhatsApp</span>
              </a>
            </section>
          </div>

          {/* RIGHT COLUMN: STICKY EVENTBRITE TICKET SELECTOR */}
          <aside id="entradas" className="lg:col-span-5 lg:sticky lg:top-24 order-1 lg:order-2 scroll-mt-24">
            <div className="rounded-3xl bg-white border-2 border-[#4A1D5E]/18 shadow-xl overflow-hidden">
              {/* Ticket Card Header */}
              <div className="bg-gradient-to-r from-[#4A1D5E] to-[#3B154C] text-white px-6 py-4 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[#F0D496] block">
                    Inscripción online
                  </span>
                  <h2 className="font-serif-sacred font-bold text-2xl leading-tight">
                    Elegí tu entrada
                  </h2>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-white/15 border border-white/25 text-[11px] font-semibold">
                  {EVENT_DETAILS.includedPerk}
                </span>
              </div>

              <div className="p-5 sm:p-6 space-y-4">
                {/* Tier 1: Sugerido $21.000 */}
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => setTicketTier('sugerido')}
                  onKeyDown={e => e.key === 'Enter' && setTicketTier('sugerido')}
                  className={`rounded-2xl border-2 p-4 transition-all cursor-pointer ${
                    ticketTier === 'sugerido'
                      ? 'border-[#4A1D5E] bg-[#4A1D5E]/[0.04]'
                      : 'border-stone-200 hover:border-[#4A1D5E]/40 bg-white'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                          ticketTier === 'sugerido' ? 'border-[#4A1D5E]' : 'border-stone-300'
                        }`}
                      >
                        {ticketTier === 'sugerido' && (
                          <span className="w-2 h-2 rounded-full bg-[#4A1D5E]" />
                        )}
                      </span>
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-bold text-[#2B2118]">Aporte Sugerido</span>
                          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#2E5526] text-white">
                            Sugerido
                          </span>
                        </div>
                        <p className="text-xs text-stone-500 mt-0.5">
                          Acceso completo a charlas, taller y jugo verde.
                        </p>
                      </div>
                    </div>
                    <span className="text-lg font-bold font-serif-sacred text-[#4A1D5E] shrink-0">
                      {formatArs(EVENT_DETAILS.suggestedAmount)}
                    </span>
                  </div>
                </div>

                {/* Tier 2: Solidario Mayor */}
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => setTicketTier('solidario_mayor')}
                  onKeyDown={e => e.key === 'Enter' && setTicketTier('solidario_mayor')}
                  className={`rounded-2xl border-2 p-4 transition-all cursor-pointer space-y-3 ${
                    ticketTier === 'solidario_mayor'
                      ? 'border-[#4A1D5E] bg-[#4A1D5E]/[0.04]'
                      : 'border-stone-200 hover:border-[#4A1D5E]/40 bg-white'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                          ticketTier === 'solidario_mayor' ? 'border-[#4A1D5E]' : 'border-stone-300'
                        }`}
                      >
                        {ticketTier === 'solidario_mayor' && (
                          <span className="w-2 h-2 rounded-full bg-[#4A1D5E]" />
                        )}
                      </span>
                      <div>
                        <span className="text-sm font-bold text-[#2B2118] block">
                          Aporte Solidario Mayor
                        </span>
                        <p className="text-xs text-stone-500 mt-0.5">
                          Para quienes deseen y puedan colaborar con un monto mayor.
                        </p>
                      </div>
                    </div>
                    <span className="text-base font-bold font-serif-sacred text-[#4A1D5E] shrink-0">
                      {formatArs(Math.max(21000, higherAmount || 25000))}
                    </span>
                  </div>

                  {ticketTier === 'solidario_mayor' && (
                    <div
                      className="space-y-2 pt-2 border-t border-[#4A1D5E]/15"
                      onClick={e => e.stopPropagation()}
                    >
                      <div className="flex flex-wrap gap-1.5">
                        {HIGHER_SUGGESTIONS.map(val => (
                          <button
                            key={val}
                            type="button"
                            onClick={() => setHigherAmount(val)}
                            className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold border transition-colors cursor-pointer ${
                              higherAmount === val
                                ? 'bg-[#4A1D5E] text-white border-[#4A1D5E]'
                                : 'bg-white text-stone-700 border-stone-200 hover:border-[#4A1D5E]'
                            }`}
                          >
                            {formatArs(val)}
                          </button>
                        ))}
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-stone-600 shrink-0">
                          Otro monto ($):
                        </span>
                        <input
                          type="number"
                          min={21000}
                          step={1000}
                          value={higherAmount}
                          onChange={e => setHigherAmount(Number(e.target.value))}
                          className="w-full px-3 py-1.5 rounded-lg border border-stone-300 bg-white text-xs font-mono font-bold focus:outline-none focus:ring-2 focus:ring-[#4A1D5E]"
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Tier 3: Fraterno Abierto ($0 / A voluntad) */}
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => setTicketTier('fraterno_abierto')}
                  onKeyDown={e => e.key === 'Enter' && setTicketTier('fraterno_abierto')}
                  className={`rounded-2xl border-2 p-4 transition-all cursor-pointer space-y-3 ${
                    ticketTier === 'fraterno_abierto'
                      ? 'border-[#2E5526] bg-[#2E5526]/[0.05]'
                      : 'border-stone-200 hover:border-[#2E5526]/40 bg-white'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                          ticketTier === 'fraterno_abierto' ? 'border-[#2E5526]' : 'border-stone-300'
                        }`}
                      >
                        {ticketTier === 'fraterno_abierto' && (
                          <span className="w-2 h-2 rounded-full bg-[#2E5526]" />
                        )}
                      </span>
                      <div>
                        <span className="text-sm font-bold text-[#2B2118] block">
                          Entrada Fraterna Abierta
                        </span>
                        <p className="text-xs text-stone-500 mt-0.5">
                          No excluyente: si hoy no podés abonarlo, sos bienvenido/a igual.
                        </p>
                      </div>
                    </div>
                    <span className="text-sm font-bold text-[#2E5526] shrink-0">
                      {freeAmount > 0 ? formatArs(freeAmount) : '$0 / A voluntad'}
                    </span>
                  </div>

                  {ticketTier === 'fraterno_abierto' && (
                    <div
                      className="flex items-center gap-2 pt-2 border-t border-[#2E5526]/15"
                      onClick={e => e.stopPropagation()}
                    >
                      <span className="text-xs font-semibold text-stone-600 shrink-0">
                        Aporte opcional ($):
                      </span>
                      <input
                        type="number"
                        min={0}
                        step={1000}
                        value={freeAmount}
                        onChange={e => setFreeAmount(Math.max(0, Number(e.target.value)))}
                        className="w-full px-3 py-1.5 rounded-lg border border-stone-300 bg-white text-xs font-mono font-bold focus:outline-none focus:ring-2 focus:ring-[#2E5526]"
                      />
                    </div>
                  )}
                </div>

                {/* Quantity Stepper */}
                <div className="rounded-2xl bg-[#FAF5EA] border border-[#E6DAC3] px-4 py-3 flex items-center justify-between">
                  <div>
                    <span className="text-xs font-bold text-[#2B2118] block">
                      Cantidad de lugares
                    </span>
                    <span className="text-[11px] text-stone-500">Máximo 6 por inscripción</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setQuantity(q => Math.max(1, q - 1))}
                      disabled={quantity <= 1}
                      className="w-8 h-8 rounded-full bg-white border border-stone-300 hover:border-[#4A1D5E] disabled:opacity-40 flex items-center justify-center cursor-pointer disabled:cursor-not-allowed"
                      aria-label="Restar un lugar"
                    >
                      <Minus className="w-3.5 h-3.5 text-stone-700" />
                    </button>
                    <span className="text-base font-bold font-mono w-5 text-center">{quantity}</span>
                    <button
                      type="button"
                      onClick={() => setQuantity(q => Math.min(6, q + 1))}
                      disabled={quantity >= 6}
                      className="w-8 h-8 rounded-full bg-white border border-stone-300 hover:border-[#4A1D5E] disabled:opacity-40 flex items-center justify-center cursor-pointer disabled:cursor-not-allowed"
                      aria-label="Sumar un lugar"
                    >
                      <Plus className="w-3.5 h-3.5 text-stone-700" />
                    </button>
                  </div>
                </div>

                {/* Total */}
                <div className="flex items-baseline justify-between pt-2 border-t border-stone-200">
                  <span className="text-xs font-bold uppercase tracking-wider text-stone-500">
                    Total estimado
                  </span>
                  <span className="text-3xl font-bold font-serif-sacred text-[#4A1D5E]">
                    {totalAmount > 0 ? formatArs(totalAmount) : 'Sin cargo ($0)'}
                  </span>
                </div>

                {/* Primary CTA */}
                <button
                  type="button"
                  onClick={handleOpenCheckout}
                  className="w-full py-3.5 rounded-2xl bg-[#4A1D5E] hover:bg-[#3B154C] text-white text-sm font-bold shadow-lg shadow-[#4A1D5E]/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Ticket className="w-4 h-4 text-[#F0D496]" />
                  <span>Reservar mi lugar</span>
                </button>

                {/* Existing registration notice */}
                {eventRegistrations.length > 0 && (
                  <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs">
                    <span className="text-emerald-900 font-medium">
                      Tenés <strong>{eventRegistrations.length}</strong>{' '}
                      {eventRegistrations.length === 1 ? 'pase guardado' : 'pases guardados'} aquí.
                    </span>
                    <button
                      type="button"
                      onClick={handleViewLatestPass}
                      className="font-bold text-[#2E5526] hover:underline shrink-0 cursor-pointer"
                    >
                      Ver pase
                    </button>
                  </div>
                )}

                <p className="text-[11px] text-stone-500 text-center leading-relaxed">
                  Inscripción inmediata sin tarjeta • Consultas:{' '}
                  <a
                    href={`https://wa.me/${EVENT_DETAILS.contact.rawPhone}`}
                    target="_blank"
                    rel="noreferrer"
                    className="font-semibold text-[#2E5526] hover:underline"
                  >
                    {EVENT_DETAILS.contact.name} ({EVENT_DETAILS.contact.displayPhone})
                  </a>
                </p>
              </div>
            </div>
          </aside>
        </div>
      </main>

      {/* 4. DEDICATED SPONSORS SECTION (Deep Botanical Green Band Echoing Flyer) */}
      <section
        id="sponsors"
        className="w-full bg-gradient-to-b from-[#2E5526] via-[#264920] to-[#1E3B19] text-white py-14 sm:py-16 border-t-4 border-[#C8963E]/60"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
          <div className="text-center space-y-2.5 max-w-2xl mx-auto">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-[#CFE8CA]">
              <Sprout className="w-3.5 h-3.5" />
              <span>Sponsors & Acompañan</span>
            </span>
            <h2 className="font-serif-sacred font-bold text-3xl sm:text-4xl text-white">
              Instituciones que hacen posible este encuentro
            </h2>
            <p className="text-sm text-[#D7E6D4] leading-relaxed">
              Organizado por estudiantes del <strong>Proseminario Latinoamericano</strong>, con el
              acompañamiento fraterno de:
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {EVENT_DETAILS.sponsors.map(sponsor => (
              <a
                key={sponsor.id}
                href={sponsor.url}
                target="_blank"
                rel="noreferrer"
                className="group rounded-3xl bg-white/[0.06] hover:bg-white/[0.11] border border-white/15 hover:border-[#E6C27A]/50 p-7 flex flex-col items-center text-center transition-all duration-200 backdrop-blur-xs"
              >
                <div className="h-24 w-full flex items-center justify-center mb-5">
                  <img
                    src={sponsor.logo}
                    alt={`Logo de ${sponsor.name}`}
                    className={`${sponsor.logoClassName || 'h-16'} w-auto max-w-[230px] object-contain opacity-95 group-hover:opacity-100 group-hover:scale-105 transition-transform duration-200`}
                  />
                </div>
                <h3 className="font-serif-sacred font-bold text-xl text-white leading-snug">
                  {sponsor.name}
                </h3>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#E6C27A] mt-1">
                  {sponsor.subtitle}
                </p>
                <p className="text-xs text-[#D7E6D4]/90 mt-2.5 leading-relaxed">
                  {sponsor.description}
                </p>
              </a>
            ))}
          </div>

          <div className="text-center text-xs sm:text-sm font-serif text-[#DCEAD9]/90 pt-2">
            Comunidad de Cristianos • Sociedad Antroposófica • Proseminario Latinoamericano
          </div>
        </div>
      </section>

      {/* 5. FOOTER (Closed site — no navigation back to main portal) */}
      <footer className="bg-[#182E14] text-[#C5D8C1] py-6 px-4 border-t border-white/10">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <span>
            © 2026–2027 Proseminario Latinoamericano — <strong>Nutrición Espiritual</strong>
          </span>
          <div className="flex flex-wrap items-center gap-4">
            <a
              href={EVENT_DETAILS.flyerDownloadHref}
              download="flyer-nutricion-espiritual-9-enero.jpg"
              className="hover:text-white transition-colors inline-flex items-center gap-1"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Descargar Flyer</span>
            </a>
            <button
              type="button"
              onClick={() => setIsOrganizersOpen(true)}
              className="hover:text-white transition-colors cursor-pointer inline-flex items-center gap-1.5 text-[#E6C27A]"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>Acceso Organizadores / Excel</span>
            </button>
          </div>
        </div>
      </footer>

      {/* MOBILE STICKY BOTTOM BAR */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E5D7C0] px-4 py-3 shadow-[0_-4px_20px_rgba(0,0,0,0.08)] flex items-center justify-between gap-3">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500 block">
            {quantity} {quantity === 1 ? 'lugar' : 'lugares'} • {EVENT_DETAILS.includedPerk}
          </span>
          <span className="text-lg font-bold font-serif-sacred text-[#4A1D5E]">
            {totalAmount > 0 ? formatArs(totalAmount) : 'Sin cargo ($0)'}
          </span>
        </div>
        <button
          type="button"
          onClick={handleOpenCheckout}
          className="px-5 py-2.5 rounded-xl bg-[#4A1D5E] hover:bg-[#3B154C] text-white text-xs sm:text-sm font-bold shadow-md inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Ticket className="w-4 h-4 text-[#F0D496]" />
          <span>Anotarme</span>
        </button>
      </div>

      {/* CHECKOUT / DIGITAL PASS MODAL */}
      <EventCheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => {
          setIsCheckoutOpen(false);
          setViewPassReg(null);
        }}
        ticketTier={ticketTier}
        unitAmount={unitAmount}
        quantity={quantity}
        onConfirm={handleConfirmRegistration}
        onCopy={handleCopy}
        initialConfirmedReg={viewPassReg}
        onRegisterAnother={() => setViewPassReg(null)}
      />

      {/* ORGANIZERS & EXCEL MODAL */}
      <EventOrganizersModal
        isOpen={isOrganizersOpen}
        onClose={() => setIsOrganizersOpen(false)}
        onCopy={handleCopy}
        onNotify={showToast}
      />

      {/* FLYER LIGHTBOX MODAL */}
      <Modal
        isOpen={isFlyerLightboxOpen}
        onClose={() => setIsFlyerLightboxOpen(false)}
        title="Flyer oficial del encuentro"
        subtitle={`${EVENT_DETAILS.dateShort} • ${EVENT_DETAILS.timeLabel} • ${EVENT_DETAILS.venueName}`}
        maxWidth="lg"
      >
        <div className="space-y-4">
          <img
            src={EVENT_DETAILS.flyerSrc}
            alt="Flyer oficial Nutrición Espiritual"
            className="w-full h-auto rounded-2xl border border-stone-200"
          />
          <a
            href={EVENT_DETAILS.flyerDownloadHref}
            download="flyer-nutricion-espiritual-9-enero.jpg"
            className="w-full py-3 rounded-xl bg-[#2E5526] hover:bg-[#24441D] text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Descargar flyer</span>
          </a>
        </div>
      </Modal>

      {/* SHARE INVITATION MODAL */}
      <Modal
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        title="Compartir invitación"
        subtitle="Enviá el texto oficial junto con el enlace de inscripción"
        maxWidth="lg"
      >
        <div className="space-y-4">
          <textarea
            readOnly
            rows={12}
            value={shareText}
            className="w-full p-3.5 rounded-2xl bg-[#FAF5EA] border border-[#E6DAC3] text-xs font-sans text-stone-800 leading-relaxed focus:outline-none"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <a
              href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
              target="_blank"
              rel="noreferrer"
              className="py-3 rounded-xl bg-[#25D366] hover:bg-[#1FB858] text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors"
            >
              <MessageCircle className="w-4 h-4 fill-white" />
              <span>Enviar por WhatsApp</span>
            </a>
            <button
              type="button"
              onClick={() => handleCopy(shareText, 'Invitación y enlace')}
              className="py-3 rounded-xl bg-[#4A1D5E] hover:bg-[#3B154C] text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              {copiedField === 'Invitación y enlace' ? (
                <Check className="w-4 h-4 text-[#CFE8CA]" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
              <span>
                {copiedField === 'Invitación y enlace' ? '¡Copiado!' : 'Copiar texto completo'}
              </span>
            </button>
          </div>
          <button
            type="button"
            onClick={() => handleCopy(registrationUrl, 'Enlace de inscripción')}
            className="w-full py-2.5 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 text-xs font-semibold text-stone-700 flex items-center justify-center gap-2 cursor-pointer"
          >
            <Copy className="w-3.5 h-3.5 text-[#4A1D5E]" />
            <span className="truncate">Copiar enlace: {registrationUrl}</span>
          </button>
        </div>
      </Modal>
    </div>
  );
};
