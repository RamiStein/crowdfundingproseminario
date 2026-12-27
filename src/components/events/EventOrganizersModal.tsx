import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ClipboardCopy,
  Download,
  MessageCircle,
  Search,
  Trash2,
  Users
} from 'lucide-react';
import { Modal } from '../common/Modal';
import { EventRegistration } from '../../types';
import {
  exportRegistrationsCsv,
  formatArs,
  PAYMENT_METHOD_LABELS,
  TIER_LABELS
} from './eventUtils';

interface EventOrganizersModalProps {
  isOpen: boolean;
  onClose: () => void;
  registrations: EventRegistration[];
  onToggleCheckIn: (id: string) => void;
  onDelete: (id: string) => void;
  onCopy: (text: string, label: string) => void;
}

export const EventOrganizersModal: React.FC<EventOrganizersModalProps> = ({
  isOpen,
  onClose,
  registrations,
  onToggleCheckIn,
  onDelete,
  onCopy
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'todos' | 'pendientes' | 'acreditados'>('todos');

  const stats = useMemo(() => {
    const totalRegistrations = registrations.length;
    const totalPeople = registrations.reduce((acc, r) => acc + r.quantity, 0);
    const checkedInPeople = registrations
      .filter(r => r.checkedIn)
      .reduce((acc, r) => acc + r.quantity, 0);
    const totalEstimated = registrations.reduce((acc, r) => acc + r.totalAmount, 0);
    return { totalRegistrations, totalPeople, checkedInPeople, totalEstimated };
  }, [registrations]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return registrations.filter(r => {
      if (statusFilter === 'pendientes' && r.checkedIn) return false;
      if (statusFilter === 'acreditados' && !r.checkedIn) return false;
      if (!q) return true;
      return (
        r.fullName.toLowerCase().includes(q) ||
        r.email.toLowerCase().includes(q) ||
        r.phone.toLowerCase().includes(q) ||
        r.code.toLowerCase().includes(q) ||
        (r.companions && r.companions.toLowerCase().includes(q))
      );
    });
  }, [registrations, searchQuery, statusFilter]);

  const handleCopySummary = () => {
    if (registrations.length === 0) return;
    const lines = [
      `*LISTADO INSCRIPTOS — NUTRICIÓN ESPIRITUAL (Sáb 9/1)*`,
      `Total registros: ${stats.totalRegistrations} | Personas: ${stats.totalPeople} | Acreditados: ${stats.checkedInPeople}`,
      ''
    ];
    registrations.forEach((r, idx) => {
      lines.push(
        `${idx + 1}. [${r.checkedIn ? '✅' : '⏳'}] ${r.fullName} (x${r.quantity}) — ${r.code} — ${r.totalAmount > 0 ? formatArs(r.totalAmount) : '$0'} — ${r.phone}`
      );
    });
    onCopy(lines.join('\n'), 'Listado copiado para WhatsApp');
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Panel de Organizadores y Acreditación"
      subtitle="Seguimiento de inscripciones guardadas en este dispositivo y control de puerta"
      maxWidth="3xl"
    >
      <div className="space-y-5">
        {/* KPIs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="rounded-2xl bg-[#FAF5EA] border border-[#E6DAC3] p-3.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500 block">
              Registros
            </span>
            <span className="text-2xl font-bold font-serif-sacred text-[#2B2118]">
              {stats.totalRegistrations}
            </span>
          </div>
          <div className="rounded-2xl bg-purple-50/70 border border-[#4A1D5E]/20 p-3.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#4A1D5E]/80 block">
              Personas totales
            </span>
            <span className="text-2xl font-bold font-serif-sacred text-[#4A1D5E]">
              {stats.totalPeople}
            </span>
          </div>
          <div className="rounded-2xl bg-emerald-50/70 border border-[#2E5526]/20 p-3.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#2E5526] block">
              Acreditados
            </span>
            <span className="text-2xl font-bold font-serif-sacred text-[#2E5526]">
              {stats.checkedInPeople}
            </span>
          </div>
          <div className="rounded-2xl bg-amber-50/80 border border-amber-200 p-3.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 block">
              Aporte estimado
            </span>
            <span className="text-xl font-bold font-serif-sacred text-amber-950">
              {formatArs(stats.totalEstimated)}
            </span>
          </div>
        </div>

        {/* Local storage info note */}
        <div className="text-[11px] text-stone-600 bg-stone-50 border border-stone-200 rounded-xl px-3.5 py-2.5 leading-relaxed">
          <strong>Nota:</strong> Las inscripciones completadas en esta página se guardan localmente
          en tu navegador y también pueden confirmarse directamente al WhatsApp de Gabriela. Usá{' '}
          <strong>Exportar CSV</strong> para llevarlas a Excel o Google Sheets.
        </div>

        {/* Actions + Search + Filter */}
        <div className="flex flex-col sm:flex-row gap-2.5 sm:items-center justify-between">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Buscar por nombre, código, email o teléfono..."
              className="w-full pl-9 pr-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#4A1D5E]"
            />
          </div>

          <div className="flex items-center gap-1 bg-stone-100 p-1 rounded-xl border border-stone-200 text-xs font-semibold shrink-0">
            {(['todos', 'pendientes', 'acreditados'] as const).map(tab => (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className={`px-3 py-1.5 rounded-lg capitalize transition-colors cursor-pointer ${
                  statusFilter === tab
                    ? 'bg-white text-stone-900 shadow-xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Export buttons */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={registrations.length === 0}
            onClick={() => exportRegistrationsCsv(registrations)}
            className="px-3.5 py-2 rounded-xl bg-[#2E5526] hover:bg-[#24441D] disabled:opacity-40 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:cursor-not-allowed"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Exportar CSV (Excel/Sheets)</span>
          </button>
          <button
            type="button"
            disabled={registrations.length === 0}
            onClick={handleCopySummary}
            className="px-3.5 py-2 rounded-xl bg-white hover:bg-stone-50 disabled:opacity-40 text-stone-700 border border-stone-200 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:cursor-not-allowed"
          >
            <ClipboardCopy className="w-3.5 h-3.5 text-[#4A1D5E]" />
            <span>Copiar listado para WhatsApp</span>
          </button>
        </div>

        {/* List */}
        <div className="space-y-2.5 max-h-[45vh] overflow-y-auto pr-1">
          {filtered.length === 0 ? (
            <div className="py-10 text-center rounded-2xl border border-dashed border-stone-300 bg-stone-50/60 space-y-2">
              <Users className="w-8 h-8 text-stone-300 mx-auto" />
              <p className="text-sm font-semibold text-stone-600">
                {registrations.length === 0
                  ? 'Todavía no hay inscripciones registradas en este dispositivo.'
                  : 'No hay resultados para tu búsqueda.'}
              </p>
            </div>
          ) : (
            filtered.map(reg => {
              const cleanPhone = reg.phone.replace(/[^\d]/g, '');
              const waHref = cleanPhone
                ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(
                    `Hola ${reg.fullName}, te escribimos desde la organización de Nutrición Espiritual (Sábado 9 de enero) sobre tu pase ${reg.code}.`
                  )}`
                : undefined;

              return (
                <div
                  key={reg.id}
                  className={`rounded-2xl border p-4 transition-all ${
                    reg.checkedIn
                      ? 'bg-emerald-50/50 border-emerald-200'
                      : 'bg-white border-stone-200'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded-md bg-[#4A1D5E]/10 text-[#4A1D5E]">
                          {reg.code}
                        </span>
                        <span className="text-sm font-bold text-[#2B2118]">{reg.fullName}</span>
                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-stone-100 text-stone-700">
                          ×{reg.quantity}
                        </span>
                        {reg.checkedIn && (
                          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#2E5526] text-white">
                            Acreditado
                          </span>
                        )}
                      </div>

                      <div className="text-xs text-stone-600 flex flex-wrap gap-x-3 gap-y-0.5">
                        <span>{reg.email}</span>
                        <span>•</span>
                        <span>{reg.phone}</span>
                      </div>

                      <div className="text-[11px] text-stone-500 flex flex-wrap gap-x-2 gap-y-0.5">
                        <span className="font-semibold text-[#4A1D5E]">
                          {TIER_LABELS[reg.ticketTier]}
                        </span>
                        <span>
                          ({reg.totalAmount > 0 ? formatArs(reg.totalAmount) : '$0'} —{' '}
                          {PAYMENT_METHOD_LABELS[reg.paymentMethod]})
                        </span>
                        {reg.companions && <span>• Acomp.: {reg.companions}</span>}
                        {reg.dietaryNote && <span>• Nota: {reg.dietaryNote}</span>}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onToggleCheckIn(reg.id)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                          reg.checkedIn
                            ? 'bg-white border border-emerald-300 text-[#2E5526] hover:bg-emerald-50'
                            : 'bg-[#2E5526] text-white hover:bg-[#24441D]'
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{reg.checkedIn ? 'Quitar' : 'Acreditar'}</span>
                      </button>

                      {waHref && (
                        <a
                          href={waHref}
                          target="_blank"
                          rel="noreferrer"
                          title="Escribir por WhatsApp"
                          className="p-2 rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-[#1F9E4E] transition-colors"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                        </a>
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm(`¿Eliminar la inscripción de ${reg.fullName}?`)) {
                            onDelete(reg.id);
                          }
                        }}
                        title="Eliminar inscripción"
                        className="p-2 rounded-xl border border-stone-200 bg-white hover:bg-rose-50 hover:border-rose-200 text-stone-400 hover:text-rose-600 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </Modal>
  );
};
