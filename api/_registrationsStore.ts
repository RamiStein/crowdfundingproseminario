import { del, get, list, put } from '@vercel/blob';

export type StoredTicketTier = 'sugerido' | 'solidario_mayor' | 'fraterno_abierto';
export type StoredPaymentMethod = 'transferencia' | 'efectivo_sede' | 'sin_cargo';

export interface StoredRegistration {
  id: string;
  code: string;
  fullName: string;
  email: string;
  phone: string;
  quantity: number;
  companions?: string;
  ticketTier: StoredTicketTier;
  unitAmount: number;
  totalAmount: number;
  paymentMethod: StoredPaymentMethod;
  dietaryNote?: string;
  referralSource?: string;
  registeredAt: string;
  checkedIn: boolean;
  checkedInAt?: string;
}

export const REGISTRATIONS_PREFIX = 'nutricion-espiritual-2027/registrations/';

export const EXCEL_HEADERS = [
  'Fecha y Hora',
  'Código',
  'Nombre y Apellido',
  'Email',
  'WhatsApp / Teléfono',
  'Lugares',
  'Acompañantes',
  'Modalidad',
  'Aporte Unitario (ARS)',
  'Aporte Total (ARS)',
  'Forma de Aporte',
  'Nota / Jugo Verde',
  'Cómo se enteró',
  'Acreditado'
] as const;

export const TIER_LABELS: Record<StoredTicketTier, string> = {
  sugerido: 'Aporte Sugerido',
  solidario_mayor: 'Aporte Solidario Mayor',
  fraterno_abierto: 'Entrada Fraterna Abierta'
};

export const PAYMENT_LABELS: Record<StoredPaymentMethod, string> = {
  transferencia: 'Transferencia bancaria',
  efectivo_sede: 'Efectivo en la sede',
  sin_cargo: 'Entrada fraterna sin costo'
};

export function isAuthorized(request: Request): boolean {
  const adminKey = process.env.EVENT_ADMIN_KEY;
  const exportToken = process.env.EVENT_EXPORT_TOKEN;

  if (!adminKey && !exportToken) {
    console.error('Missing EVENT_ADMIN_KEY and EVENT_EXPORT_TOKEN env vars');
    return false;
  }

  const url = new URL(request.url);
  const providedHeader = request.headers.get('x-admin-key')?.trim() || '';
  const providedKey = url.searchParams.get('key')?.trim() || '';
  const providedToken = url.searchParams.get('token')?.trim() || '';

  const matchesAdmin = Boolean(adminKey) && (providedHeader === adminKey || providedKey === adminKey);
  const matchesExport = Boolean(exportToken) && (providedToken === exportToken || providedKey === exportToken);

  return matchesAdmin || matchesExport;
}

export function isAdminAuthorized(request: Request): boolean {
  const adminKey = process.env.EVENT_ADMIN_KEY;
  if (!adminKey) {
    console.error('Missing EVENT_ADMIN_KEY env var');
    return false;
  }
  const url = new URL(request.url);
  const providedHeader = request.headers.get('x-admin-key')?.trim() || '';
  const providedKey = url.searchParams.get('key')?.trim() || '';
  return providedHeader === adminKey || providedKey === adminKey;
}

export function sanitizeId(id: string): string {
  return id.replace(/[^a-zA-Z0-9_-]/g, '');
}

export function generateTicketCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 4; i++) {
    suffix += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `NE-0901-${suffix}`;
}

export async function saveRegistration(reg: StoredRegistration): Promise<StoredRegistration> {
  const safeId = sanitizeId(reg.id);
  const pathname = `${REGISTRATIONS_PREFIX}${safeId}.json`;
  const normalized: StoredRegistration = { ...reg, id: safeId };

  await put(pathname, JSON.stringify(normalized), {
    access: 'private',
    contentType: 'application/json',
    addRandomSuffix: false,
    allowOverwrite: true
  });

  return normalized;
}

async function readRegistrationBlob(pathname: string): Promise<StoredRegistration | null> {
  const result = await get(pathname, { access: 'private', useCache: false });
  if (!result || result.statusCode !== 200 || !result.stream) {
    return null;
  }
  const text = await new Response(result.stream).text();
  return JSON.parse(text) as StoredRegistration;
}

export async function listRegistrations(): Promise<StoredRegistration[]> {
  const blobs: Array<{ pathname: string }> = [];
  let cursor: string | undefined;

  do {
    const page = await list({ prefix: REGISTRATIONS_PREFIX, cursor, limit: 1000 });
    for (const blob of page.blobs) {
      if (blob.pathname.endsWith('.json')) {
        blobs.push({ pathname: blob.pathname });
      }
    }
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);

  const items = await Promise.all(
    blobs.map(async b => {
      try {
        return await readRegistrationBlob(b.pathname);
      } catch (err) {
        console.error(`Failed reading registration blob ${b.pathname}:`, err);
        return null;
      }
    })
  );

  return items
    .filter((item): item is StoredRegistration => item !== null)
    .sort((a, b) => new Date(b.registeredAt).getTime() - new Date(a.registeredAt).getTime());
}

export async function updateCheckIn(
  id: string,
  explicitCheckedIn?: boolean
): Promise<StoredRegistration | null> {
  const safeId = sanitizeId(id);
  if (!safeId) return null;
  const pathname = `${REGISTRATIONS_PREFIX}${safeId}.json`;
  const existing = await readRegistrationBlob(pathname);
  if (!existing) return null;

  const nextCheckedIn =
    typeof explicitCheckedIn === 'boolean' ? explicitCheckedIn : !existing.checkedIn;

  const updated: StoredRegistration = {
    ...existing,
    checkedIn: nextCheckedIn,
    checkedInAt: nextCheckedIn ? new Date().toISOString() : undefined
  };

  return saveRegistration(updated);
}

export async function removeRegistration(id: string): Promise<boolean> {
  const safeId = sanitizeId(id);
  if (!safeId) return false;
  const pathname = `${REGISTRATIONS_PREFIX}${safeId}.json`;
  await del(pathname);
  return true;
}

export function formatRegistrationDateAR(iso: string): string {
  try {
    return new Date(iso).toLocaleString('es-AR', {
      timeZone: 'America/Argentina/Buenos_Aires',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch {
    return iso;
  }
}

export function formatRegistrationRow(r: StoredRegistration): (string | number)[] {
  return [
    formatRegistrationDateAR(r.registeredAt),
    r.code,
    r.fullName,
    r.email,
    r.phone,
    r.quantity,
    r.companions || '',
    TIER_LABELS[r.ticketTier] || r.ticketTier,
    r.unitAmount,
    r.totalAmount,
    PAYMENT_LABELS[r.paymentMethod] || r.paymentMethod,
    r.dietaryNote || '',
    r.referralSource || '',
    r.checkedIn ? 'Sí' : 'No'
  ];
}

export function computeStats(registrations: StoredRegistration[]) {
  return {
    totalRegistrations: registrations.length,
    totalPeople: registrations.reduce((sum, r) => sum + (Number(r.quantity) || 0), 0),
    checkedInPeople: registrations
      .filter(r => r.checkedIn)
      .reduce((sum, r) => sum + (Number(r.quantity) || 0), 0),
    totalEstimated: registrations.reduce((sum, r) => sum + (Number(r.totalAmount) || 0), 0)
  };
}
