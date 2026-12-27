import * as XLSX from 'xlsx';
import {
  computeStats,
  EXCEL_HEADERS,
  formatRegistrationRow,
  isAuthorized,
  listRegistrations,
  TIER_LABELS
} from './_registrationsStore.js';

function escapeCsvCell(value: string | number): string {
  const str = String(value ?? '');
  return `"${str.replace(/"/g, '""')}"`;
}

export async function GET(request: Request): Promise<Response> {
  if (!isAuthorized(request)) {
    return new Response(
      JSON.stringify({ ok: false, error: 'Acceso no autorizado. Token o clave inválidos.' }),
      {
        status: 401,
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': 'no-store'
        }
      }
    );
  }

  try {
    const url = new URL(request.url);
    const format = (url.searchParams.get('format') || 'xlsx').toLowerCase();
    const registrations = await listRegistrations();
    const rows = registrations.map(formatRegistrationRow);

    if (format === 'csv') {
      const csvLines = [
        EXCEL_HEADERS.map(escapeCsvCell).join(','),
        ...rows.map(row => row.map(escapeCsvCell).join(','))
      ];
      return new Response(csvLines.join('\r\n'), {
        status: 200,
        headers: {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': 'inline; filename="inscriptos-nutricion-espiritual.csv"',
          'Cache-Control': 'no-store'
        }
      });
    }

    const workbook = XLSX.utils.book_new();

    // Sheet 1: Inscriptos
    const sheetData = [[...EXCEL_HEADERS], ...rows];
    const wsInscriptos = XLSX.utils.aoa_to_sheet(sheetData);
    wsInscriptos['!cols'] = [
      { wch: 20 }, // Fecha y Hora
      { wch: 15 }, // Código
      { wch: 28 }, // Nombre y Apellido
      { wch: 28 }, // Email
      { wch: 20 }, // WhatsApp / Teléfono
      { wch: 10 }, // Lugares
      { wch: 26 }, // Acompañantes
      { wch: 26 }, // Modalidad
      { wch: 20 }, // Aporte Unitario
      { wch: 20 }, // Aporte Total
      { wch: 24 }, // Forma de Aporte
      { wch: 30 }, // Nota / Jugo Verde
      { wch: 24 }, // Cómo se enteró
      { wch: 12 }  // Acreditado
    ];
    XLSX.utils.book_append_sheet(workbook, wsInscriptos, 'Inscriptos');

    // Sheet 2: Resumen
    const stats = computeStats(registrations);
    const byTier = (['sugerido', 'solidario_mayor', 'fraterno_abierto'] as const).map(tier => {
      const subset = registrations.filter(r => r.ticketTier === tier);
      return [
        TIER_LABELS[tier],
        subset.length,
        subset.reduce((acc, r) => acc + r.quantity, 0),
        subset.reduce((acc, r) => acc + r.totalAmount, 0)
      ];
    });

    const summaryData = [
      ['Resumen — Nutrición Espiritual (Charla y Taller a Beneficio)'],
      ['Fecha del encuentro', 'Sábado 9 de enero de 2027 • 13:20 a 18:00 hs'],
      ['Sede', 'Sociedad Antroposófica en Buenos Aires (Crisólogo Larralde 2224)'],
      ['Última actualización', new Date().toLocaleString('es-AR', { timeZone: 'America/Argentina/Buenos_Aires' })],
      [],
      ['Métrica', 'Valor'],
      ['Registros totales', stats.totalRegistrations],
      ['Personas / Lugares totales', stats.totalPeople],
      ['Personas acreditadas en puerta', stats.checkedInPeople],
      ['Aporte total estimado (ARS)', stats.totalEstimated],
      [],
      ['Modalidad', 'Registros', 'Lugares', 'Aporte estimado (ARS)'],
      ...byTier
    ];

    const wsResumen = XLSX.utils.aoa_to_sheet(summaryData);
    wsResumen['!cols'] = [{ wch: 34 }, { wch: 38 }, { wch: 14 }, { wch: 22 }];
    XLSX.utils.book_append_sheet(workbook, wsResumen, 'Resumen');

    const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' }) as Buffer;

    return new Response(new Uint8Array(buffer), {
      status: 200,
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': 'attachment; filename="inscriptos-nutricion-espiritual.xlsx"',
        'Cache-Control': 'no-store'
      }
    });
  } catch (err) {
    console.error('GET /api/registrations-excel failed:', err);
    return new Response(
      JSON.stringify({ ok: false, error: 'Error al generar el archivo Excel.' }),
      {
        status: 500,
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': 'no-store'
        }
      }
    );
  }
}
