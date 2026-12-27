import { EventRegistration, EventTicketTier } from '../../types';
import flyerImg from '../../assets/evento/flyer-nutricion-espiritual.jpg';
import speakerAlexImg from '../../assets/evento/speaker-alex.png';
import speakerJuanImg from '../../assets/evento/speaker-juan.png';
import logoComunidadImg from '../../assets/evento/logo-comunidad-cristianos.png';
import logoSociedadImg from '../../assets/evento/logo-sociedad-antroposofica.png';
import logoAabdaImg from '../../assets/evento/logo-aabda.png';

export interface EventSpeaker {
  id: string;
  name: string;
  role: string;
  photo: string;
  bio: string;
  topics: string[];
}

export interface EventSponsor {
  id: string;
  name: string;
  subtitle: string;
  description: string;
  logo: string;
  url: string;
  logoClassName?: string;
}

export const EVENT_DETAILS = {
  title: 'Nutrición Espiritual',
  subtitle: 'Charla y Taller a Beneficio',
  eyebrow: 'Evento organizado por estudiantes del Proseminario',
  benefitText: 'A beneficio del viaje de inmersión de estudiantes del Proseminario.',
  dateShort: 'Sábado 9 de enero',
  dateFull: 'Sábado 9 de enero de 2027',
  timeLabel: '13:20 a 18:00 hs',
  venueName: 'Sociedad Antroposófica en Argentina',
  venueAddress: 'Crisólogo Larralde 2224, Núñez, Ciudad Autónoma de Buenos Aires',
  venueCity: 'Buenos Aires, Argentina',
  modalityLabel: 'Jornada abierta • Con inscripción previa',
  suggestedAmount: 21000,
  includedPerk: 'Incluye jugo verde',
  fraternalText:
    'Es una contribución fraterna y no excluyente: que lo económico no sea un impedimento. Quienes no puedan abonarlo son igualmente bienvenidos, y quienes deseen y puedan pueden aportar un monto mayor.',
  flyerSrc: flyerImg,
  flyerDownloadHref: flyerImg,
  mapEmbedUrl:
    'https://www.google.com/maps?q=Cris%C3%B3logo+Larralde+2224,+Buenos+Aires,+Argentina&output=embed',
  googleMapsUrl:
    'https://www.google.com/maps/search/?api=1&query=Sociedad+Antropos%C3%B3fica+en+la+Argentina+Cris%C3%B3logo+Larralde+2224+Buenos+Aires',
  bank: {
    alias: 'secretaria.rectoria',
    cbu: '1430001713043355500012',
    titular: 'María Cecilia Fernanda Madero',
    banco: 'Brubank'
  },
  contact: {
    name: 'Merlín Molins',
    displayPhone: '+54 9 351 791 1262',
    rawPhone: '5493517911262'
  },
  speakers: [
    {
      id: 'alex',
      name: 'Alex von Foerster',
      role: 'Cocinero, docente y permacultor',
      photo: speakerAlexImg,
      bio: 'Referente en Argentina en alimentación consciente, fermentación natural y hábitos de vida sustentables. Técnico en dietética y nutrición natural, creador de Alimento y Conciencia y autor del libro «Una cocina que te cambia la vida».',
      topics: ['Alimentación consciente', 'Alimentos vivos y fermentos', 'Permacultura cotidiana']
    },
    {
      id: 'juan',
      name: 'Juan Martín Richter',
      role: 'Presidente de AABDA — Asociación para la Agricultura Biológico-Dinámica',
      photo: speakerJuanImg,
      bio: 'Ingeniero agrónomo y referente de la agricultura biodinámica en Argentina y la región. Cofundador de la granja biodinámica La Choza y especialista en preparados biodinámicos, plantas medicinales y vitalidad del suelo.',
      topics: ['Agricultura biodinámica', 'Vitalidad de la tierra', 'Vínculo ser humano–naturaleza']
    }
  ] as EventSpeaker[],
  sponsors: [
    {
      id: 'comunidad',
      name: 'La Comunidad de Cristianos',
      subtitle: 'Movimiento de renovación religiosa',
      description: 'Acompaña y sostiene el camino formativo del Proseminario Latinoamericano.',
      logo: logoComunidadImg,
      url: 'https://www.comunidaddecristianos.org',
      logoClassName: 'h-16 sm:h-[74px]'
    },
    {
      id: 'sociedad',
      name: 'Sociedad Antroposófica en la Argentina',
      subtitle: 'Sede anfitriona • Núñez, CABA',
      description: 'Abre sus puertas en Crisólogo Larralde 2224 para recibir esta jornada abierta.',
      logo: logoSociedadImg,
      url: 'https://www.sociedadantroposofica.com.ar',
      logoClassName: 'h-[70px] sm:h-20'
    },
    {
      id: 'aabda',
      name: 'AABDA',
      subtitle: 'Asociación para la Agricultura Biológico-Dinámica',
      description: 'Impulsa la agricultura biodinámica, el cuidado de la tierra y los alimentos vivos.',
      logo: logoAabdaImg,
      url: 'https://www.aabda.com.ar',
      logoClassName: 'h-10 sm:h-11'
    }
  ] as EventSponsor[]
};

export const TIER_LABELS: Record<EventTicketTier, string> = {
  sugerido: 'Aporte Sugerido',
  solidario_mayor: 'Aporte Solidario Mayor',
  fraterno_abierto: 'Entrada Fraterna Abierta'
};

export const PAYMENT_METHOD_LABELS: Record<EventRegistration['paymentMethod'], string> = {
  transferencia: 'Transferencia bancaria',
  efectivo_sede: 'Efectivo en la sede',
  sin_cargo: 'Entrada fraterna sin costo'
};

export function formatArs(amount: number): string {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: 0
  }).format(amount);
}

export function generateTicketCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 4; i++) {
    suffix += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `NE-0901-${suffix}`;
}

export function getGoogleCalendarUrl(): string {
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: `${EVENT_DETAILS.title} — ${EVENT_DETAILS.subtitle}`,
    dates: '20270109T162000Z/20270109T210000Z',
    location: `${EVENT_DETAILS.venueName}, ${EVENT_DETAILS.venueAddress}`,
    details: `${EVENT_DETAILS.eyebrow}. ${EVENT_DETAILS.benefitText}\n\nExpositores:\n• Alex von Foerster (Cocinero, docente y permacultor)\n• Juan Martín Richter (Presidente de AABDA)\n\nAporte sugerido: $21.000 (incluye jugo verde). Contribución fraterna y no excluyente.`
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function downloadEventIcs(): void {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Proseminario Latinoamericano//Nutricion Espiritual//ES',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    'UID:nutricion-espiritual-20270109@proseminario.online',
    'DTSTAMP:20261227T022000Z',
    'DTSTART:20270109T162000Z',
    'DTEND:20270109T210000Z',
    'SUMMARY:Nutrición Espiritual — Charla y Taller a Beneficio',
    'DESCRIPTION:Evento organizado por estudiantes del Proseminario a beneficio de su viaje de inmersión. Expositores: Alex von Foerster y Juan Martín Richter (AABDA). Aporte sugerido: $21.000 (incluye jugo verde). Contribución fraterna y no excluyente.',
    'LOCATION:Sociedad Antroposófica en Buenos Aires\\, Crisólogo Larralde 2224\\, CABA',
    'STATUS:CONFIRMED',
    'END:VEVENT',
    'END:VCALENDAR'
  ];
  const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'nutricion-espiritual-9-enero.ics';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function buildWhatsAppRegistrationUrl(reg: EventRegistration): string {
  const lines = [
    `Hola Merlín, confirmo mi inscripción al encuentro *Nutrición Espiritual* (Sábado 9 de enero, 13:20 a 18:00 hs):`,
    '',
    `• *Código de pase:* ${reg.code}`,
    `• *Nombre:* ${reg.fullName}`,
    `• *Email:* ${reg.email}`,
    `• *Teléfono:* ${reg.phone}`,
    `• *Cantidad de lugares:* ${reg.quantity}${reg.companions ? ` (Acompañantes: ${reg.companions})` : ''}`,
    `• *Modalidad:* ${TIER_LABELS[reg.ticketTier]}`,
    `• *Aporte:* ${reg.totalAmount > 0 ? formatArs(reg.totalAmount) : 'Entrada fraterna sin cargo ($0)'}`,
    `• *Forma de aporte:* ${PAYMENT_METHOD_LABELS[reg.paymentMethod]}`
  ];

  if (reg.dietaryNote) {
    lines.push(`• *Nota / jugo verde:* ${reg.dietaryNote}`);
  }
  if (reg.referralSource) {
    lines.push(`• *Se enteró por:* ${reg.referralSource}`);
  }

  lines.push('', '¡Muchas gracias! Nos vemos en la Sociedad Antroposófica.');

  return `https://wa.me/${EVENT_DETAILS.contact.rawPhone}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function buildEventShareText(registrationUrl: string): string {
  return `🌿 *NUTRICIÓN ESPIRITUAL*
_Charla y Taller a Beneficio (encuentro único)_

Evento organizado por estudiantes del Proseminario, a beneficio de su viaje de inmersión.

🗓 Sábado 9 de enero | ⏰ 13:20 a 18:00 hs
📍 Sede: Sociedad Antroposófica en Argentina (Crisólogo Larralde 2224 - CABA)
📲 Consultas: Merlín Molins — +54 9 351 791 1262

*Expositores:*
• Alex von Foerster (Cocinero, docente y permacultor)
• Juan Martín Richter (Presidente de AABDA — Asociación para la Agricultura Biológico-Dinámica)

💛 *Aporte sugerido: $21.000 (incluye jugo verde)*
Es una contribución fraterna y no excluyente: que lo económico no sea un impedimento. Quienes no puedan abonarlo son igualmente bienvenidos, y quienes deseen y puedan pueden aportar un monto mayor.

Comunidad de Cristianos • Sociedad Antroposófica • Proseminario Latinoamericano

✍️ *Inscribite acá:*
${registrationUrl}`;
}

function escapeCsvCell(value: string | number | boolean | undefined): string {
  const str = value === undefined || value === null ? '' : String(value);
  return `"${str.replace(/"/g, '""')}"`;
}

export function exportRegistrationsCsv(registrations: EventRegistration[]): void {
  const headers = [
    'Código',
    'Fecha de registro',
    'Nombre y Apellido',
    'Email',
    'Teléfono / WhatsApp',
    'Cantidad',
    'Acompañantes',
    'Modalidad',
    'Aporte unitario (ARS)',
    'Aporte total (ARS)',
    'Forma de aporte',
    'Nota / Jugo verde',
    'Cómo se enteró',
    'Acreditado'
  ];

  const rows = registrations.map(r => [
    r.code,
    new Date(r.registeredAt).toLocaleString('es-AR'),
    r.fullName,
    r.email,
    r.phone,
    r.quantity,
    r.companions || '',
    TIER_LABELS[r.ticketTier],
    r.unitAmount,
    r.totalAmount,
    PAYMENT_METHOD_LABELS[r.paymentMethod],
    r.dietaryNote || '',
    r.referralSource || '',
    r.checkedIn ? 'Sí' : 'No'
  ]);

  const csvContent =
    '\uFEFF' +
    [headers, ...rows].map(row => row.map(escapeCsvCell).join(',')).join('\r\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `inscriptos-nutricion-espiritual-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
