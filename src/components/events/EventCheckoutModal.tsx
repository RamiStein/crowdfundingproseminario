import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  Check,
  CheckCircle2,
  Cloud,
  Copy,
  Download,
  ExternalLink,
  Heart,
  Loader2,
  MapPin,
  MessageCircle,
  Printer,
  Sparkles,
  Ticket,
  UserPlus,
  Users
} from 'lucide-react';
import { Modal } from '../common/Modal';
import { EventPaymentMethod, EventRegistration, EventTicketTier } from '../../types';
import {
  buildWhatsAppRegistrationUrl,
  downloadEventIcs,
  EVENT_DETAILS,
  formatArs,
  generateTicketCode,
  getGoogleCalendarUrl,
  PAYMENT_METHOD_LABELS,
  TIER_LABELS
} from './eventUtils';

interface EventCheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  ticketTier: EventTicketTier;
  unitAmount: number;
  quantity: number;
  onConfirm: (reg: EventRegistration) => Promise<{ synced: boolean }>;
  onCopy: (text: string, label: string) => void;
  initialConfirmedReg?: EventRegistration | null;
  onRegisterAnother?: () => void;
}

const REFERRAL_OPTIONS = [
  'Comunidad de Cristianos',
  'Sociedad Antroposófica',
  'AABDA',
  'Proseminario',
  'Invitación / Redes'
];

// Deterministic barcode bars visual from pass code
const TicketBarcode: React.FC<{ code: string }> = ({ code }) => {
  const bars: number[] = [];
  for (let i = 0; i < 36; i++) {
    const charCode = code.charCodeAt(i % code.length);
    const width = ((charCode + i * 7) % 3) + 1;
    bars.push(width);
  }
  return (
    <div className="flex items-stretch justify-center gap-[2px] h-10 px-2" aria-hidden="true">
      {bars.map((w, idx) => (
        <span
          key={idx}
          className="bg-[#2B2118] rounded-[0.5px]"
          style={{
            width: `${w * 1.5}px`,
            opacity: idx % 5 === 0 ? 0.45 : 0.9
          }}
        />
      ))}
    </div>
  );
};

export const EventCheckoutModal: React.FC<EventCheckoutModalProps> = ({
  isOpen,
  onClose,
  ticketTier,
  unitAmount,
  quantity,
  onConfirm,
  onCopy,
  initialConfirmedReg = null,
  onRegisterAnother
}) => {
  const totalAmount = unitAmount * quantity;
  const isFree = totalAmount === 0;

  const [confirmedReg, setConfirmedReg] = useState<EventRegistration | null>(initialConfirmedReg);
  const [cloudSynced, setCloudSynced] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [companions, setCompanions] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<EventPaymentMethod>(
    isFree ? 'sin_cargo' : 'transferencia'
  );
  const [dietaryNote, setDietaryNote] = useState('');
  const [referralSource, setReferralSource] = useState<string>('');
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setConfirmedReg(initialConfirmedReg || null);
      setCloudSynced(false);
      setIsSubmitting(false);
      setPaymentMethod(totalAmount === 0 ? 'sin_cargo' : 'transferencia');
      setFormError(null);
    }
  }, [isOpen, initialConfirmedReg, totalAmount]);

  const handleCopyLocal = (text: string, field: string) => {
    onCopy(text, field);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2200);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    if (!fullName.trim()) {
      setFormError('Por favor ingresa tu nombre y apellido.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setFormError('Por favor ingresa un correo electrónico válido.');
      return;
    }
    if (!phone.trim()) {
      setFormError('Por favor ingresa tu número de WhatsApp o teléfono.');
      return;
    }
    setFormError(null);
    setIsSubmitting(true);

    const newReg: EventRegistration = {
      id: `evt_reg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      code: generateTicketCode(),
      fullName: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      quantity,
      companions: quantity > 1 && companions.trim() ? companions.trim() : undefined,
      ticketTier,
      unitAmount,
      totalAmount,
      paymentMethod: isFree ? 'sin_cargo' : paymentMethod,
      dietaryNote: dietaryNote.trim() || undefined,
      referralSource: referralSource || undefined,
      registeredAt: new Date().toISOString(),
      checkedIn: false
    };

    try {
      const result = await onConfirm(newReg);
      setCloudSynced(result.synced);
      setConfirmedReg(newReg);
    } catch {
      setCloudSynced(false);
      setConfirmedReg(newReg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStartAnother = () => {
    setConfirmedReg(null);
    setCloudSynced(false);
    setFullName('');
    setEmail('');
    setPhone('');
    setCompanions('');
    setDietaryNote('');
    setReferralSource('');
    setFormError(null);
    if (onRegisterAnother) onRegisterAnother();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={confirmedReg ? '¡Tu lugar está reservado!' : 'Completar inscripción'}
      subtitle={
        confirmedReg
          ? `Pase digital generado • ${EVENT_DETAILS.dateShort} • ${EVENT_DETAILS.timeLabel}`
          : `${EVENT_DETAILS.title} — ${EVENT_DETAILS.venueName}`
      }
      maxWidth="2xl"
    >
      {!confirmedReg ? (
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Order Summary Strip */}
          <div className="rounded-2xl bg-[#FAF5EA] border border-[#E6DAC3] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start space-x-3">
              <div className="w-10 h-10 rounded-xl bg-[#4A1D5E] text-white flex items-center justify-center shrink-0">
                <Ticket className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#4A1D5E]">
                  {TIER_LABELS[ticketTier]}
                </p>
                <p className="text-sm font-semibold text-[#2B2118]">
                  {quantity} {quantity === 1 ? 'lugar' : 'lugares'} • {EVENT_DETAILS.includedPerk}
                </p>
                <button
                  type="button"
                  onClick={onClose}
                  className="text-xs font-semibold text-[#2E5526] hover:underline inline-flex items-center gap-1 mt-0.5 cursor-pointer"
                >
                  <ArrowLeft className="w-3 h-3" />
                  <span>Cambiar entrada</span>
                </button>
              </div>
            </div>
            <div className="text-left sm:text-right border-t sm:border-t-0 border-[#E6DAC3] pt-2 sm:pt-0">
              <span className="text-[11px] uppercase tracking-wider text-stone-500 block font-semibold">
                Total estimado
              </span>
              <span className="text-2xl font-bold font-serif-sacred text-[#4A1D5E]">
                {totalAmount > 0 ? formatArs(totalAmount) : 'Sin cargo ($0)'}
              </span>
            </div>
          </div>

          {formError && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-semibold text-rose-800">
              {formError}
            </div>
          )}

          {/* Attendee Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-wide text-stone-700 mb-1">
                Nombre y Apellido *
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={e => setFullName(e.target.value)}
                placeholder="Ej. María Eugenia López"
                className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#4A1D5E]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-stone-700 mb-1">
                Correo electrónico *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="nombre@correo.com"
                className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#4A1D5E]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-stone-700 mb-1">
                WhatsApp / Teléfono *
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={e => setPhone(e.target.value)}
                placeholder="Ej. 11 5555 1234"
                className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#4A1D5E]"
              />
            </div>

            {quantity > 1 && (
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold uppercase tracking-wide text-stone-700 mb-1">
                  <span className="inline-flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-[#4A1D5E]" />
                    Nombres de acompañantes (opcional)
                  </span>
                </label>
                <input
                  type="text"
                  value={companions}
                  onChange={e => setCompanions(e.target.value)}
                  placeholder={
                    quantity === 2
                      ? 'Ingresa el nombre de tu acompañante'
                      : `Ingresa los nombres de tus ${quantity - 1} acompañantes`
                  }
                  className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#4A1D5E]"
                />
              </div>
            )}
          </div>

          {/* Payment method */}
          <div className="space-y-2">
            <label className="block text-xs font-bold uppercase tracking-wide text-stone-700">
              Forma de aporte
            </label>
            {isFree ? (
              <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center gap-2.5 text-xs sm:text-sm text-emerald-900">
                <Heart className="w-4 h-4 text-[#2E5526] shrink-0" />
                <span>
                  <strong>Entrada fraterna sin costo:</strong> sos igualmente bienvenido/a. Que lo
                  económico no sea un impedimento.
                </span>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('transferencia')}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                    paymentMethod === 'transferencia'
                      ? 'border-[#4A1D5E] bg-[#4A1D5E]/5 ring-1 ring-[#4A1D5E]'
                      : 'border-stone-200 bg-white hover:border-stone-300'
                  }`}
                >
                  <span className="text-xs font-bold text-[#2B2118] block">
                    Transferencia bancaria
                  </span>
                  <span className="text-[11px] text-stone-500 block mt-0.5">
                    Alias: {EVENT_DETAILS.bank.alias}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('efectivo_sede')}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                    paymentMethod === 'efectivo_sede'
                      ? 'border-[#4A1D5E] bg-[#4A1D5E]/5 ring-1 ring-[#4A1D5E]'
                      : 'border-stone-200 bg-white hover:border-stone-300'
                  }`}
                >
                  <span className="text-xs font-bold text-[#2B2118] block">
                    Efectivo en la sede
                  </span>
                  <span className="text-[11px] text-stone-500 block mt-0.5">
                    Se abona al llegar el sábado 9/1
                  </span>
                </button>
              </div>
            )}
          </div>

          {/* Dietary / optional note */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wide text-stone-700 mb-1">
              Nota, consulta o preferencia para el jugo verde (opcional)
            </label>
            <textarea
              rows={2}
              value={dietaryNote}
              onChange={e => setDietaryNote(e.target.value)}
              placeholder="Ej. alguna alergia alimentaria, necesidad de accesibilidad o mensaje..."
              className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#4A1D5E]"
            />
          </div>

          {/* Referral Pills */}
          <div className="space-y-2">
            <label className="block text-xs font-bold uppercase tracking-wide text-stone-700">
              ¿Cómo te enteraste del encuentro? (opcional)
            </label>
            <div className="flex flex-wrap gap-1.5">
              {REFERRAL_OPTIONS.map(option => {
                const active = referralSource === option;
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setReferralSource(active ? '' : option)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                      active
                        ? 'bg-[#2E5526] text-white border-[#2E5526]'
                        : 'bg-white text-stone-600 border-stone-200 hover:border-[#2E5526]/50'
                    }`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Submit */}
          <div className="pt-2 space-y-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 bg-[#4A1D5E] hover:bg-[#3B154C] disabled:opacity-65 text-white rounded-xl text-sm font-bold shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:cursor-wait"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-[#F0D496]" />
                  <span>Guardando inscripción...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4 text-[#E6C27A]" />
                  <span>Confirmar inscripción</span>
                </>
              )}
            </button>
            <p className="text-[11px] text-stone-500 text-center leading-relaxed">
              Tu inscripción se registra en la planilla oficial del encuentro y además recibirás tu
              pase digital para presentar en puerta.
            </p>
          </div>
        </form>
      ) : (
        <div className="space-y-5">
          {cloudSynced && (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2 flex items-center gap-2 text-xs font-bold text-[#2E5526]">
              <Cloud className="w-4 h-4 shrink-0" />
              <span>Guardado en el registro oficial del encuentro</span>
            </div>
          )}

          {/* Digital Ticket Stub */}
          <div className="rounded-3xl overflow-hidden border border-[#DCCBB0] bg-[#FAF5EA] shadow-md print:shadow-none">
            <div className="bg-gradient-to-r from-[#4A1D5E] via-[#5A2570] to-[#2E5526] text-white px-5 py-4 flex items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-[#F0D496]">
                  <Sparkles className="w-3 h-3" />
                  <span>Pase Digital de Ingreso</span>
                </div>
                <h4 className="font-serif-sacred font-bold text-2xl leading-tight mt-0.5">
                  {EVENT_DETAILS.title}
                </h4>
                <p className="text-xs text-white/85 italic">{EVENT_DETAILS.subtitle}</p>
              </div>
              <div className="text-right shrink-0 bg-white/15 backdrop-blur-xs rounded-xl px-3 py-2 border border-white/25">
                <span className="text-[9px] uppercase tracking-wider text-white/80 block font-semibold">
                  Código
                </span>
                <span className="font-mono font-bold text-sm tracking-wider text-[#F6DFAC]">
                  {confirmedReg.code}
                </span>
              </div>
            </div>

            <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500 block">
                  Asistente titular
                </span>
                <span className="text-sm font-bold text-[#2B2118]">{confirmedReg.fullName}</span>
                {confirmedReg.companions && (
                  <span className="text-[11px] text-stone-600 block mt-0.5">
                    Acompañantes: {confirmedReg.companions}
                  </span>
                )}
              </div>

              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500 block">
                  Fecha y horario
                </span>
                <span className="text-sm font-semibold text-[#2B2118] inline-flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-[#4A1D5E]" />
                  {EVENT_DETAILS.dateShort} • {EVENT_DETAILS.timeLabel}
                </span>
              </div>

              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500 block">
                  Sede
                </span>
                <span className="text-sm font-semibold text-[#2B2118] inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-[#2E5526]" />
                  {EVENT_DETAILS.venueName}
                </span>
              </div>

              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500 block">
                  Entrada & Aporte
                </span>
                <span className="text-sm font-bold text-[#4A1D5E]">
                  {TIER_LABELS[confirmedReg.ticketTier]} × {confirmedReg.quantity}
                </span>
                <span className="text-[11px] text-stone-600 block">
                  {confirmedReg.totalAmount > 0
                    ? `${formatArs(confirmedReg.totalAmount)} • ${PAYMENT_METHOD_LABELS[confirmedReg.paymentMethod]}`
                    : 'Entrada fraterna sin cargo ($0)'}
                </span>
              </div>
            </div>

            {/* Perforated Divider */}
            <div className="relative flex items-center px-5">
              <div className="w-5 h-5 rounded-full bg-white border border-[#DCCBB0] -ml-7 shrink-0" />
              <div className="flex-1 border-t-2 border-dashed border-[#D6C3A5]" />
              <div className="w-5 h-5 rounded-full bg-white border border-[#DCCBB0] -mr-7 shrink-0" />
            </div>

            <div className="px-5 py-4 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-full bg-[#2E5526] text-white text-[11px] font-bold">
                  {EVENT_DETAILS.includedPerk}
                </span>
                <span className="text-[11px] text-stone-600">
                  Presentalo al llegar en la sede
                </span>
              </div>
              <div className="text-center">
                <TicketBarcode code={confirmedReg.code} />
                <span className="text-[10px] font-mono text-stone-500 tracking-widest">
                  {confirmedReg.code}
                </span>
              </div>
            </div>
          </div>

          {/* Primary WhatsApp Confirmation CTA */}
          <div className="space-y-2.5">
            <a
              href={buildWhatsAppRegistrationUrl(confirmedReg)}
              target="_blank"
              rel="noreferrer"
              className="w-full py-3.5 bg-[#25D366] hover:bg-[#1FB858] text-white rounded-xl text-sm font-bold shadow-sm transition-colors flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-4 h-4 fill-white" />
              <span>Confirmar mi inscripción por WhatsApp</span>
            </a>
            <p className="text-[11px] text-stone-500 text-center">
              Se abrirá un mensaje listo para {EVENT_DETAILS.contact.name} (
              {EVENT_DETAILS.contact.displayPhone}) con tu código {confirmedReg.code}.
            </p>
          </div>

          {/* Transfer details if chosen */}
          {confirmedReg.paymentMethod === 'transferencia' && confirmedReg.totalAmount > 0 && (
            <div className="rounded-2xl bg-purple-50/70 border border-[#4A1D5E]/20 p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#4A1D5E]">
                  Datos para transferir {formatArs(confirmedReg.totalAmount)}
                </span>
                <span className="text-[11px] font-semibold text-stone-600">
                  {EVENT_DETAILS.bank.banco}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                <div className="bg-white rounded-xl border border-stone-200 p-2.5 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <span className="text-[10px] uppercase font-bold text-stone-400 block">
                      Alias
                    </span>
                    <span className="font-mono font-bold text-stone-900 truncate block">
                      {EVENT_DETAILS.bank.alias}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopyLocal(EVENT_DETAILS.bank.alias, 'alias')}
                    className="px-2.5 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 font-semibold inline-flex items-center gap-1 shrink-0 cursor-pointer"
                  >
                    {copiedField === 'alias' ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>{copiedField === 'alias' ? 'Copiado' : 'Copiar'}</span>
                  </button>
                </div>

                <div className="bg-white rounded-xl border border-stone-200 p-2.5 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <span className="text-[10px] uppercase font-bold text-stone-400 block">
                      CBU
                    </span>
                    <span className="font-mono font-bold text-stone-900 truncate block">
                      {EVENT_DETAILS.bank.cbu}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopyLocal(EVENT_DETAILS.bank.cbu, 'cbu')}
                    className="px-2.5 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 font-semibold inline-flex items-center gap-1 shrink-0 cursor-pointer"
                  >
                    {copiedField === 'cbu' ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>{copiedField === 'cbu' ? 'Copiado' : 'Copiar'}</span>
                  </button>
                </div>
              </div>
              <p className="text-[11px] text-stone-600">
                Titular: <strong>{EVENT_DETAILS.bank.titular}</strong>. Recordá enviar el
                comprobante por WhatsApp a {EVENT_DETAILS.contact.name} (
                {EVENT_DETAILS.contact.displayPhone}).
              </p>
            </div>
          )}

          {/* Secondary Utility Actions */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
            <a
              href={getGoogleCalendarUrl()}
              target="_blank"
              rel="noreferrer"
              className="px-3 py-2.5 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 text-xs font-semibold text-stone-700 flex items-center justify-center gap-1.5 transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5 text-[#4A1D5E]" />
              <span>Google Cal</span>
            </a>
            <button
              type="button"
              onClick={downloadEventIcs}
              className="px-3 py-2.5 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 text-xs font-semibold text-stone-700 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-[#2E5526]" />
              <span>Archivo .ics</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="px-3 py-2.5 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 text-xs font-semibold text-stone-700 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5 text-stone-600" />
              <span>Imprimir pase</span>
            </button>
            <button
              type="button"
              onClick={handleStartAnother}
              className="px-3 py-2.5 rounded-xl border border-[#4A1D5E]/30 bg-[#4A1D5E]/5 hover:bg-[#4A1D5E]/10 text-xs font-semibold text-[#4A1D5E] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Anotar otra</span>
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
};
