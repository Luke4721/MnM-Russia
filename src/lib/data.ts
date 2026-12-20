// Server-side access to the full dataset. Never import this from a client component (packages.json is ~4 MB).
import packages from '@/data/packages.json';
import catalogJson from '@/data/catalog.json';
import galleryJson from '@/data/gallery.json';
import heroJson from '@/data/hero-ids.json';
import editsJson from '@/data/overrides.json';
import type { Catalog, GalleryItem, Img, Pkg, TourEdit } from './types';

const edits = editsJson as unknown as Record<string, TourEdit>;
export const originalPackages = packages as unknown as Pkg[];

export function applyEdit(p: Pkg, e: TourEdit | undefined): Pkg {
  if (!e) return p;
  const price = e.price && (e.price.kind === 'request'
    ? { kind: 'request' as const, tables: e.price.tables, rub: p.price.rub }
    : { kind: e.price.kind, cur: e.price.kind === 'usd' ? 'USD' as const : 'RUB' as const, from: e.price.from, tables: e.price.tables, rub: p.price.rub,
        fromNote: p.price.kind !== 'request' ? p.price.fromNote : '', note: p.price.kind !== 'request' ? p.price.note : '', stale: false });
  return { ...p, title: e.title ?? p.title, tagline: e.tagline ?? p.tagline, intro: e.intro ?? p.intro, price: price || p.price, ...(e.cover ? { cover: e.cover, coverBorrowed: false } : {}) };
}

const edited = originalPackages.map((p) => applyEdit(p, edits[p.slug]));
const visible = (slug: string) => !edits[slug]?.hidden;
export const allPackages = edited.filter((p) => visible(p.slug));
const original = catalogJson as unknown as Catalog;
export const catalog: Catalog = {
  ...original,
  items: original.items.filter((i) => visible(i.s)).map((i) => {
    const e = edits[i.s];
    if (!e) return i;
    return {
      ...i, t: e.title ?? i.t, g: e.tagline ?? i.g,
      ...(e.price ? { p: e.price.kind === 'request' ? null : { c: e.price.kind === 'usd' ? 'USD' as const : 'RUB' as const, v: e.price.from, n: i.p?.n || '' } } : {}),
      ...(e.cover ? { cv: e.cover.id, cw: e.cover.w, ch: e.cover.h, cc: e.cover.c } : {}),
    };
  }),
};
export const gallery = (galleryJson as unknown as GalleryItem[]).filter((g) => visible(g.s));
export const heroImgs = heroJson as Img[];
export const getPackage = (slug: string) => allPackages.find((p) => p.slug === slug);
// Includes hidden tours: generated articles look programs up by code and must not break when one is hidden.
export const byCode = (code: string) => edited.find((p) => p.code === code);

export function related(p: Pkg, n = 3): Pkg[] {
  const score = (q: Pkg) => (q.collection === p.collection ? 2 : 0) + q.tags.filter((t) => p.tags.includes(t)).length * 3 - Math.abs(q.days - p.days) * 0.2;
  return allPackages.filter((q) => q.slug !== p.slug && q.cover && !q.coverBorrowed && q.collection !== 'short').sort((a, b) => score(b) - score(a)).slice(0, n);
}

/** Cheapest published "from" price per collection, in its own currency (for the collection index). */
export function collectionStats() {
  const out: Record<string, { n: number; from: { cur: 'USD' | 'RUB'; v: number } | null }> = {};
  for (const it of catalog.items) {
    const s = (out[it.c] ||= { n: 0, from: null });
    s.n++;
    if (it.p && (!s.from || (it.p.c === s.from.cur && it.p.v < s.from.v))) s.from = { cur: it.p.c, v: it.p.v };
  }
  return out;
}

export const catByCode = (code: string) => catalog.items.find((i) => i.k === code);
export const catByCodes = (codes: string[]) => codes.map(catByCode).filter(Boolean) as Catalog['items'];
