'use client';
// A row of arched photo windows that slides sideways. Arrows and touch both move it; nothing wraps onto a second line.
import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useLang } from './Lang';
import { imgSrc } from '@/lib/site';

export type RailItem = { href: string; ru: string; en: string; dru: string; den: string; img: string };

// If the image optimiser fails once, fall back to the original file instead of leaving a broken picture.
export const retry = (id: string) => (e: React.SyntheticEvent<HTMLImageElement>) => {
  const i = e.currentTarget;
  if (i.dataset.f) return;
  i.dataset.f = '1'; i.srcset = ''; i.src = imgSrc(id);
};

export function Rail({ items }: { items: RailItem[] }) {
  const { lang } = useLang();
  const track = useRef<HTMLUListElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });
  const sync = useCallback(() => {
    const t = track.current; if (!t) return;
    setEdge({ start: t.scrollLeft < 4, end: t.scrollLeft + t.clientWidth >= t.scrollWidth - 4 });
  }, []);
  useEffect(() => { sync(); addEventListener('resize', sync); return () => removeEventListener('resize', sync); }, [sync]);
  const go = (d: number) => track.current?.scrollBy({ left: d * track.current.clientWidth * 0.8, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  return (
    <div className="wrail">
      <div className="wrail__ctl">
        <button type="button" onClick={() => go(-1)} disabled={edge.start} aria-label={lang === 'en' ? 'Previous' : 'Назад'}>←</button>
        <button type="button" onClick={() => go(1)} disabled={edge.end} aria-label={lang === 'en' ? 'Next' : 'Вперёд'}>→</button>
      </div>
      <ul ref={track} className="wrail__track" onScroll={sync}>
        {items.map((it) => (
          <li key={it.href} className="wrail__item">
            <Link href={it.href}>
              <span className="wrail__img"><Image src={imgSrc(it.img)} alt="" fill sizes="(max-width: 767px) 100vw, 40vw" quality={70} onError={retry(it.img)} /></span>
              <span className="wrail__t display">{lang === 'en' ? it.en : it.ru}</span>
              <span className="wrail__d">{lang === 'en' ? it.den : it.dru}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
