'use client';
// Twelve months as an open book. Each spread: the photograph on the left page, the destination on the right. Turning a page changes the month.
import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { useLang } from './Lang';
import { retry } from './Rail';
import { MONTHS, imgSrc } from '@/lib/site';

export type BookMonth = { s: string; m: number; t: string; g: string; d: number; price: string; img: string; c: string };
const EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const NEAR = 2; // photographs further than this from the open spread are not loaded yet

export function Book({ months }: { months: BookMonth[] }) {
  const { lang } = useLang();
  const en = lang === 'en';
  const [cur, setCur] = useState(0);
  const N = months.length;
  const mname = (m: number) => (en ? EN : MONTHS)[m - 1];
  const go = (n: number) => setCur(Math.max(0, Math.min(N - 1, n)));

  const photo = (k: number) => {
    const it = months[k];
    return (
      <div className="bk-photo" style={{ '--c': it.c } as React.CSSProperties}>
        <div className="bk-arch">
          {Math.abs(k - cur) <= NEAR && <Image src={imgSrc(it.img)} alt={k === cur ? it.t.split(':')[0] : ''} fill sizes="(max-width: 767px) 130vw, 50vw" quality={72} onError={retry(it.img)} />}
        </div>
      </div>
    );
  };
  const text = (k: number, flat = false) => {
    const it = months[k];
    return (
      <div className="bk-text">
        <p className="eyebrow">{String(k + 1).padStart(2, '0')} / {N}</p>
        <h3 className="bk-month display">{mname(it.m)}</h3>
        <p className="bk-title display">{it.t.split(':')[0]}</p>
        <p className="bk-tag">{it.g}</p>
        <p className="bk-meta">{it.d} {en ? 'days' : 'дн.'}{it.price ? ` · ${it.price}` : ''}</p>
        <Link className="alink" href={`/destinations/${it.s}`} tabIndex={flat || k === cur ? 0 : -1}>{en ? 'See the route' : 'Смотреть маршрут'} <span className="alink__arrow" aria-hidden="true">→</span></Link>
      </div>
    );
  };

  return (
    <div className="bk">
      <div className="bk__book" role="group" aria-roledescription="book" aria-label={en ? 'Twelve months' : 'Двенадцать месяцев'}>
        <div className="bk__page bk__page--l" inert={cur !== 0}>{photo(0)}</div>
        {months.map((it, k) => {
          const flipped = k < cur;
          return (
            <div key={it.s} className={`bk__leaf ${flipped ? 'is-flipped' : ''}`} style={{ zIndex: flipped ? 100 + k : 100 - k }}>
              <div className="bk__face bk__face--f" inert={k !== cur}>{text(k)}</div>
              <div className="bk__face bk__face--b" inert={k + 1 !== cur}>
                {k + 1 < N ? photo(k + 1) : (
                  <div className="bk-text bk-end"><Link className="bk-all display" href="/destinations?c=12x">{en ? 'All routes' : 'Все маршруты'} <span aria-hidden="true">→</span></Link></div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="bk__flat">
        {photo(cur)}
        {text(cur, true)}
      </div>

      <div className="bk__ctl">
        <button type="button" onClick={() => go(cur - 1)} disabled={cur === 0} aria-label={en ? 'Previous month' : 'Предыдущий месяц'}>←</button>
        <ol className="bk__months">
          {months.map((it, k) => <li key={it.s}><button type="button" aria-current={k === cur ? 'true' : undefined} onClick={() => go(k)}>{mname(it.m).slice(0, 3)}</button></li>)}
        </ol>
        <button type="button" onClick={() => go(cur + 1)} disabled={cur === N - 1} aria-label={en ? 'Next month' : 'Следующий месяц'}>→</button>
      </div>
    </div>
  );
}
