// One endpoint for the admin screens. Everything except login needs the session cookie.
import { randomBytes } from 'node:crypto';
import type { SavedArticle } from '@/lib/blog';
import { applyEdit, originalPackages } from '@/lib/data';
import { site } from '@/lib/site';
import { checkPassword, configured, getJson, imageUrl, listKeys, newSession, put, validSession } from '@/lib/store';
import type { Img, TourEdit } from '@/lib/types';

const json = (body: unknown, status = 200, headers: Record<string, string> = {}) => Response.json(body, { status, headers: { 'cache-control': 'no-store', ...headers } });
const bad = (error: string, status = 422) => json({ error }, status);
const cookie = (value: string, age: number) => ({ 'set-cookie': `mnm_admin=${value}; Path=/api/admin; HttpOnly; SameSite=Strict; Max-Age=${age}${process.env.VERCEL ? '; Secure' : ''}` });

const SETTINGS = ['phone', 'mobile', 'mobile2', 'whatsapp', 'telegram', 'email', 'office', 'instagram', 'facebook', 'youtube'] as const;
const LINKS = ['whatsapp', 'telegram', 'instagram', 'facebook', 'youtube'];
// shortcut: whole-file read and write, so two people saving at the same moment can overwrite each other. Fine for one admin.
const tours = async () => (await getJson<Record<string, TourEdit>>('database/overrides.json')) || {};
const articles = async () => (await getJson<SavedArticle[]>('database/articles.json')) || [];

const text = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const img = (v: unknown): Img | null => {
  const i = v as Img | null;
  return i && /^u[0-9a-f]{12}$/.test(i.id) && i.w > 0 && i.h > 0 && /^#[0-9a-f]{6}$/i.test(i.c) ? { id: i.id, w: Math.round(i.w), h: Math.round(i.h), c: i.c } : null;
};
const isTables = (v: unknown): v is string[][][] => Array.isArray(v) && v.length <= 20 && v.every((t) => Array.isArray(t) && t.length <= 60 && t.every((r) => Array.isArray(r) && r.length <= 20 && r.every((c) => typeof c === 'string' && c.length <= 300)));

export async function GET(req: Request) {
  if (!validSession(req.headers.get('cookie'))) return bad(configured() ? 'login' : 'ADMIN_PASSWORD is not set (8 characters or more)', 401);
  const q = new URL(req.url).searchParams;
  switch (q.get('r')) {
    case 'tours': {
      const e = await tours();
      return json(originalPackages.map((p) => ({ slug: p.slug, code: p.code, title: e[p.slug]?.title ?? p.title, hidden: !!e[p.slug]?.hidden, edited: !!e[p.slug] })));
    }
    case 'tour': {
      const p = originalPackages.find((x) => x.slug === q.get('slug'));
      if (!p) return bad('not found', 404);
      const e = (await tours())[p.slug];
      const t = applyEdit(p, e);
      return json({ slug: t.slug, code: t.code, title: t.title, tagline: t.tagline, intro: t.intro, price: { kind: t.price.kind, from: t.price.kind === 'request' ? 0 : t.price.from, tables: t.price.tables }, cover: t.cover, coverUrl: e?.cover ? imageUrl(e.cover.id) : t.cover ? `/p/${t.cover.id}.jpg` : '', hidden: !!e?.hidden, edited: !!e });
    }
    case 'articles': return json((await articles()).map((a) => ({ ...a, coverUrl: a.cover ? imageUrl(a.cover.id) : '' })));
    case 'settings': {
      const saved = (await getJson<Record<string, string>>('database/settings.json')) || {};
      return json(Object.fromEntries(SETTINGS.map((k) => [k, saved[k] ?? site[k]])));
    }
    case 'inbox': {
      const keys = await listKeys('database/enquiries/', 200);
      return json((await Promise.all(keys.map((k) => getJson(k)))).filter(Boolean));
    }
    case 'me': return json({ ok: true, canPublish: !!process.env.DEPLOY_HOOK });
    default: return bad('unknown request', 400);
  }
}

// shortcut: per-instance counter, like the enquiry form. A long ADMIN_PASSWORD is the real protection.
const fails = new Map<string, number[]>();

export async function POST(req: Request) {
  const origin = req.headers.get('origin');
  if (origin && new URL(origin).host !== req.headers.get('host')) return bad('forbidden', 403);
  if (!(req.headers.get('content-type') || '').includes('application/json')) return bad('json only', 415);
  const raw = await req.text();
  if (raw.length > 4_000_000) return bad('too large', 413);
  let b: Record<string, unknown>;
  try { b = JSON.parse(raw); if (!b || typeof b !== 'object') throw 0; } catch { return bad('invalid JSON', 400); }

  if (b.action === 'login') {
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'local';
    const recent = (fails.get(ip) || []).filter((t) => Date.now() - t < 600_000);
    if (recent.length >= 8) return bad('Too many attempts. Wait 10 minutes.', 429);
    if (!checkPassword(b.password)) {
      fails.set(ip, [...recent, Date.now()]);
      await new Promise((r) => setTimeout(r, 750));
      return bad(configured() ? 'Wrong password' : 'ADMIN_PASSWORD is not set (8 characters or more)', 401);
    }
    return json({ ok: true }, 200, cookie(newSession(), 12 * 3600));
  }
  if (b.action === 'logout') return json({ ok: true }, 200, cookie('', 0));
  if (!validSession(req.headers.get('cookie'))) return bad('login', 401);

  switch (b.action) {
    case 'tour': {
      const p = originalPackages.find((x) => x.slug === b.slug);
      if (!p) return bad('not found', 404);
      const all = await tours();
      if (b.reset) delete all[p.slug];
      else {
        const title = text(b.title, 200);
        const price = b.price as TourEdit['price'];
        if (!title) return bad('Title is required');
        if (!price || !['usd', 'rub', 'request'].includes(price.kind) || !isTables(price.tables)) return bad('Price is not valid');
        const from = Number(price.from) || 0;
        if (price.kind !== 'request' && !(from > 0)) return bad('Enter a price, or choose "on request"');
        const edit: TourEdit = {};
        const intro = (Array.isArray(b.intro) ? b.intro : []).map((x) => text(x, 4000)).filter(Boolean).slice(0, 20);
        // Only what differs from the original is stored.
        if (title !== p.title) edit.title = title;
        if (text(b.tagline, 300) !== p.tagline) edit.tagline = text(b.tagline, 300);
        if (JSON.stringify(intro) !== JSON.stringify(p.intro)) edit.intro = intro;
        const was = { kind: p.price.kind, from: p.price.kind === 'request' ? 0 : p.price.from, tables: p.price.tables };
        const now = { kind: price.kind, from: price.kind === 'request' ? 0 : from, tables: price.tables };
        if (JSON.stringify(was) !== JSON.stringify(now)) edit.price = now;
        const cover = img(b.cover);
        if (cover) edit.cover = cover;
        if (b.hidden === true) edit.hidden = true;
        if (Object.keys(edit).length) all[p.slug] = edit; else delete all[p.slug];
      }
      await put('database/overrides.json', JSON.stringify(all));
      return json({ ok: true });
    }
    case 'article': {
      const all = await articles();
      const slug = text(b.slug, 80) || `statya-${Date.now().toString(36)}`;
      if (!/^[a-z0-9-]+$/.test(slug)) return bad('Address may use only a-z, 0-9 and -');
      const rest = all.filter((a) => a.slug !== slug);
      if (!b.remove) {
        const a: SavedArticle = { slug, title: text(b.title, 200), lede: text(b.lede, 500), tag: text(b.tag, 40), body: text(b.body, 40000), cover: img(b.cover), updated: new Date().toISOString().slice(0, 10) };
        if (!a.title || !a.lede || !a.body) return bad('Title, summary and text are required');
        if (['viza-v-indiyu-dlya-rossiyan', 'pamyatka-turista-v-indiyu', 'kak-vesti-sebya-v-indii', 'usloviya-otmena-i-doplaty', 'kogda-ehat-v-indiyu-po-mesyacam', 'prazdniki-indii-dlya-poezdki', 'zolotoy-treugolnik-klassika-indii'].includes(slug)) return bad('This address is already used');
        rest.unshift(a);
      }
      await put('database/articles.json', JSON.stringify(rest));
      return json({ ok: true, slug });
    }
    case 'settings': {
      const out: Record<string, string> = {};
      for (const k of SETTINGS) {
        const v = text((b.data as Record<string, unknown>)?.[k], 200);
        if (!v) return bad(`${k} is empty`);
        if (LINKS.includes(k) && !/^https:\/\/[^\s"'<>]+$/.test(v)) return bad(`${k} must be a link starting with https://`);
        out[k] = v;
      }
      await put('database/settings.json', JSON.stringify(out));
      return json({ ok: true });
    }
    case 'image': {
      const data = Buffer.from(String(b.data || ''), 'base64');
      if (data.length < 100 || data[0] !== 0xff || data[1] !== 0xd8) return bad('Only JPEG images');
      const id = 'u' + randomBytes(6).toString('hex');
      await put(`images/${id}.jpg`, data, 'image/jpeg');
      // Locally the site serves it straight from public/p; in production the next publish copies it there.
      if (!process.env.S3_BUCKET) await put(`../public/p/${id}.jpg`, data, 'image/jpeg');
      return json({ id, url: imageUrl(id) });
    }
    case 'publish': {
      if (!process.env.DEPLOY_HOOK) return bad('Publishing is not set up yet (DEPLOY_HOOK)', 503);
      const r = await fetch(process.env.DEPLOY_HOOK, { method: 'POST' });
      return r.ok ? json({ ok: true }) : bad('Vercel refused the publish request', 502);
    }
    default: return bad('unknown request', 400);
  }
}
