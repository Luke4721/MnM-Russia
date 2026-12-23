import { site } from '@/lib/site';
import { put } from '@/lib/store';

const str = (v: unknown, min: number, max: number) => typeof v === 'string' && v.trim().length >= min && v.trim().length <= max;
const clean = (v: unknown) => String(v ?? '').split(/\s+/).join(' ').slice(0, 1000); // collapses CR/LF and line separators: no log injection

// shortcut: the counter lives in one server instance and resets on restart. Use a shared store or a Vercel firewall rule if spam gets through.
const hits = new Map<string, number[]>();
function tooMany(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < 600_000);
  if (hits.size > 5000) hits.clear();
  hits.set(ip, [...recent, now]);
  return recent.length >= 5;
}

/** Sends the request by email through Resend. False means it was not delivered. */
async function deliver(subject: string, text: string) {
  const key = process.env.RESEND_API_KEY;
  if (!key) { console.error('[zayavka] RESEND_API_KEY is not set, request not emailed'); return false; }
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' },
      // The onboarding@resend.dev sender reaches only the Resend account's own address. Verify a domain and set LEAD_FROM to send elsewhere.
      body: JSON.stringify({ from: process.env.LEAD_FROM || 'MnM Travels <onboarding@resend.dev>', to: [process.env.LEAD_EMAIL || site.email], subject, text }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) console.error('[zayavka] Resend refused', res.status, await res.text());
    return res.ok;
  } catch (e) {
    console.error('[zayavka] Resend unreachable', e);
    return false;
  }
}

export async function POST(req: Request) {
  const origin = req.headers.get('origin');
  if (origin && new URL(origin).host !== new URL(site.url).host && !/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin) && !/\.vercel\.app$/.test(new URL(origin).host)) return Response.json({ ok: false }, { status: 403 });
  if (!(req.headers.get('content-type') || '').includes('application/json') || Number(req.headers.get('content-length') || 0) > 8192) return Response.json({ ok: false }, { status: 415 });
  let b: unknown;
  try { b = JSON.parse((await req.text()).slice(0, 8192)); } catch { return Response.json({ ok: false }, { status: 400 }); }
  if (!b || typeof b !== 'object' || Array.isArray(b)) return Response.json({ ok: false }, { status: 400 });
  const r = b as Record<string, unknown>;
  if (r.company) return Response.json({ ok: true }); // honeypot: bots fill it, people never see it
  const people = Number(r.people);
  const ok = str(r.name, 1, 80) && str(r.contact, 3, 120) && str(r.tour ?? '', 0, 80) && str(r.who ?? '', 0, 40) && str(r.org ?? '', 0, 120) && Number.isInteger(people) && people >= 1 && people <= 50 && (r.message == null || str(r.message, 0, 1000));
  if (!ok) return Response.json({ ok: false }, { status: 422 });
  if (tooMany(req.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown')) return Response.json({ ok: false }, { status: 429 });
  const lead = { who: clean(r.who), org: clean(r.org), name: clean(r.name), contact: clean(r.contact), tour: clean(r.tour), people, message: clean(r.message) };
  console.log('[zayavka]', JSON.stringify(lead)); // kept in the server log even if the email fails
  // Kept for the admin inbox. A storage problem must not stop the email.
  const at = new Date().toISOString();
  await put(`database/enquiries/${at.replace(/[:.]/g, '-')}-${Math.random().toString(36).slice(2, 8)}.json`, JSON.stringify({ at, ...lead }))
    .catch((e) => console.error('[zayavka] not saved', e));
  const sent = await deliver(
    `Заявка с сайта: ${lead.name}`,
    `Кто: ${lead.who || 'Турист'}${lead.org ? ', ' + lead.org : ''}\nИмя: ${lead.name}\nКонтакт: ${lead.contact}\nТур: ${lead.tour || 'не выбран'}\nЧеловек: ${people}\nЧто важно: ${lead.message || '-'}`,
  );
  return Response.json({ ok: sent }, { status: sent ? 200 : 502 });
}
