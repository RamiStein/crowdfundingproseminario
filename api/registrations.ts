import {
  computeStats,
  generateTicketCode,
  isAdminAuthorized,
  isAuthorized,
  listRegistrations,
  removeRegistration,
  sanitizeId,
  saveRegistration,
  StoredPaymentMethod,
  StoredRegistration,
  StoredTicketTier,
  updateCheckIn
} from './_registrationsStore.js';

const VALID_TIERS: StoredTicketTier[] = ['sugerido', 'solidario_mayor', 'fraterno_abierto'];
const VALID_PAYMENTS: StoredPaymentMethod[] = ['transferencia', 'efectivo_sede', 'sin_cargo'];

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store'
    }
  });
}

export async function GET(request: Request): Promise<Response> {
  if (!isAuthorized(request)) {
    return jsonResponse({ ok: false, error: 'Clave inválida o no autorizada.' }, 401);
  }
  try {
    const registrations = await listRegistrations();
    return jsonResponse({
      ok: true,
      registrations,
      stats: computeStats(registrations)
    });
  } catch (err) {
    console.error('GET /api/registrations failed:', err);
    return jsonResponse({ ok: false, error: 'No se pudo leer el listado de inscriptos.' }, 500);
  }
}

export async function POST(request: Request): Promise<Response> {
  try {
    const payload = (await request.json()) as Partial<StoredRegistration>;

    const fullName = typeof payload.fullName === 'string' ? payload.fullName.trim() : '';
    const email = typeof payload.email === 'string' ? payload.email.trim() : '';
    const phone = typeof payload.phone === 'string' ? payload.phone.trim() : '';
    const quantity = Number(payload.quantity);

    if (!fullName || fullName.length > 160) {
      return jsonResponse({ ok: false, error: 'Nombre y apellido inválido.' }, 400);
    }
    if (!email || !email.includes('@') || email.length > 180) {
      return jsonResponse({ ok: false, error: 'Correo electrónico inválido.' }, 400);
    }
    if (!phone || phone.length > 60) {
      return jsonResponse({ ok: false, error: 'Número de WhatsApp o teléfono inválido.' }, 400);
    }
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 6) {
      return jsonResponse({ ok: false, error: 'La cantidad de lugares debe estar entre 1 y 6.' }, 400);
    }

    const ticketTier: StoredTicketTier = VALID_TIERS.includes(payload.ticketTier as StoredTicketTier)
      ? (payload.ticketTier as StoredTicketTier)
      : 'sugerido';

    const unitAmount = Math.max(0, Math.round(Number(payload.unitAmount) || 0));
    const totalAmount = Math.max(0, Math.round(Number(payload.totalAmount ?? unitAmount * quantity) || 0));

    const paymentMethod: StoredPaymentMethod =
      totalAmount === 0
        ? 'sin_cargo'
        : VALID_PAYMENTS.includes(payload.paymentMethod as StoredPaymentMethod)
          ? (payload.paymentMethod as StoredPaymentMethod)
          : 'transferencia';

    const safeProvidedId = typeof payload.id === 'string' ? sanitizeId(payload.id) : '';
    const id =
      safeProvidedId || `evt_reg_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const code =
      typeof payload.code === 'string' && /^NE-0901-[A-Z0-9]{4}$/.test(payload.code.trim())
        ? payload.code.trim()
        : generateTicketCode();

    const registration: StoredRegistration = {
      id,
      code,
      fullName,
      email,
      phone,
      quantity,
      companions:
        typeof payload.companions === 'string' && payload.companions.trim()
          ? payload.companions.trim().slice(0, 400)
          : undefined,
      ticketTier,
      unitAmount,
      totalAmount,
      paymentMethod,
      dietaryNote:
        typeof payload.dietaryNote === 'string' && payload.dietaryNote.trim()
          ? payload.dietaryNote.trim().slice(0, 600)
          : undefined,
      referralSource:
        typeof payload.referralSource === 'string' && payload.referralSource.trim()
          ? payload.referralSource.trim().slice(0, 100)
          : undefined,
      registeredAt:
        typeof payload.registeredAt === 'string' && !Number.isNaN(Date.parse(payload.registeredAt))
          ? payload.registeredAt
          : new Date().toISOString(),
      checkedIn: false
    };

    const saved = await saveRegistration(registration);
    return jsonResponse({ ok: true, registration: saved }, 201);
  } catch (err) {
    console.error('POST /api/registrations failed:', err);
    return jsonResponse({ ok: false, error: 'Error al guardar la inscripción.' }, 500);
  }
}

export async function PATCH(request: Request): Promise<Response> {
  if (!isAdminAuthorized(request)) {
    return jsonResponse({ ok: false, error: 'No autorizado.' }, 401);
  }
  try {
    const body = (await request.json()) as { id?: string; checkedIn?: boolean };
    if (!body.id || typeof body.id !== 'string') {
      return jsonResponse({ ok: false, error: 'Falta el ID de inscripción.' }, 400);
    }
    const updated = await updateCheckIn(body.id, body.checkedIn);
    if (!updated) {
      return jsonResponse({ ok: false, error: 'Inscripción no encontrada.' }, 404);
    }
    return jsonResponse({ ok: true, registration: updated });
  } catch (err) {
    console.error('PATCH /api/registrations failed:', err);
    return jsonResponse({ ok: false, error: 'No se pudo actualizar la acreditación.' }, 500);
  }
}

export async function DELETE(request: Request): Promise<Response> {
  if (!isAdminAuthorized(request)) {
    return jsonResponse({ ok: false, error: 'No autorizado.' }, 401);
  }
  try {
    const url = new URL(request.url);
    let id = url.searchParams.get('id') || '';
    if (!id) {
      try {
        const body = (await request.json()) as { id?: string };
        if (typeof body?.id === 'string') id = body.id;
      } catch {
        // Ignore empty body
      }
    }
    if (!id) {
      return jsonResponse({ ok: false, error: 'Falta el ID de inscripción.' }, 400);
    }
    const ok = await removeRegistration(id);
    if (!ok) {
      return jsonResponse({ ok: false, error: 'ID inválido.' }, 400);
    }
    return jsonResponse({ ok: true });
  } catch (err) {
    console.error('DELETE /api/registrations failed:', err);
    return jsonResponse({ ok: false, error: 'No se pudo eliminar la inscripción.' }, 500);
  }
}
