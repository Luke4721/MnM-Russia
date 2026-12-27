'use client';
// Twelve months as an open book. Each spread: the photograph on the left page, the destination on the right.
// On wide screens the book is pinned and the scroll turns its pages (an eased turn with a moving shadow);
// on phones and with reduced motion the arrows turn them.
import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useLang } from './Lang';
import { retry } from './Rail';
import { MONTHS, imgSrc } from '@/lib/site';

export type BookMonth = { s: string; m: number; t: string; g: string; d: number; r: string[]; img: string; c: string };
const EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const NEAR = 3; // photographs further than this from the open spread are not loaded yet
const VH_PER_PAGE = 0.34; // scroll distance of one page turn, in screen heights
// horizontal crop of each month's landscape photo inside the arch, chosen by eye
const OP = [54, 70, 40, 50, 25, 30, 20, 85, 30, 45, 35, 45];
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const ease = (t: number) => { const u = clamp((t - 0.15) / 0.7, 0, 1); return u * u * (3 - 2 * u); }; // a pause at each end of the turn

export function Book({ months }: { months: BookMonth[] }) {
  const { lang } = useLang();
  const en = lang === 'en';
  const [cur, setCur] = useState(0);
  const N = months.length;
  const root = useRef<HTMLDivElement>(null);
  const leaves = useRef<(HTMLDivElement | null)[]>([]);
  const prox = useRef({ p: 0 });
  const curRef = useRef(0);
  const book = useRef<HTMLDivElement>(null);
  const last_ = useRef<HTMLDivElement>(null);
  const pin = useRef<ScrollTrigger | null>(null);
  const settle = useRef<ReturnType<typeof setTimeout>>(undefined);
  const mname = (m: number) => (en ? EN : MONTHS)[m - 1];

  // Lay every leaf out for a fractional position p (0 = first spread, N-1 = all pages turned).
  const apply = useCallback((p: number) => {
    const e = leaves.current.map((_, k) => ease(clamp(p - k, 0, 1)));
    leaves.current.forEach((el, k) => {
      if (!el) return;
      el.style.transform = `rotateY(${(-180 * e[k]).toFixed(2)}deg)`;
      el.style.zIndex = String(e[k] > 0.5 ? 100 + k : 100 - k);
      el.style.setProperty('--sh', (Math.sin(e[k] * Math.PI) * 0.28).toFixed(3));
      // the leaf above casts a shadow on the page it is lifting from (right) or landing on (left)
      const up = k > 0 ? e[k - 1] : 1, dn = k + 1 < e.length ? e[k + 1] : 0;
      el.style.setProperty('--castf', (up < 0.5 ? Math.sin(up * Math.PI) : 0).toFixed(3));
      el.style.setProperty('--castb', (dn >= 0.5 ? Math.sin(dn * Math.PI) : 0).toFixed(3));
    });
    const last = e.length ? e[e.length - 1] : 1;
    last_.current?.style.setProperty('--castf', (last < 0.5 ? Math.sin(last * Math.PI) : 0).toFixed(3));
    book.current?.style.setProperty('--p', (p / (N - 1)).toFixed(3));
    const c = Math.round(p);
    if (c !== curRef.current) { curRef.current = c; setCur(c); }
  }, [N]);

  const glide = useCallback((to: number, slow = false) => {
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    gsap.to(prox.current, { p: to, duration: calm ? 0 : slow ? 1.1 : 0.7, ease: slow ? 'power2.inOut' : 'power2.out', overwrite: true, onUpdate: () => apply(prox.current.p) });
  }, [apply]);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    apply(0);
    const mm = gsap.matchMedia();
    mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
      const st = ScrollTrigger.create({
        trigger: root.current, start: 'top top+=112', end: () => `+=${Math.round((N - 1) * innerHeight * VH_PER_PAGE)}`,
        pin: true, anticipatePin: 1, invalidateOnRefresh: true,
        onUpdate: (s) => {
          const to = s.progress * (N - 1);
          glide(to);
          clearTimeout(settle.current);
          settle.current = setTimeout(() => glide(Math.round(to), true), 180); // come to rest on a whole spread
        },
      });
      pin.current = st;
      return () => { st.kill(); pin.current = null; };
    });
    return () => { mm.revert(); clearTimeout(settle.current); gsap.killTweensOf(prox.current); };
  }, [N, apply, glide]);

  const go = (n: number) => {
    const k = clamp(n, 0, N - 1), st = pin.current;
    if (st) window.scrollTo(0, st.start + (k / (N - 1)) * (st.end - st.start)); // the pinned book follows the scroll
    else glide(k, true);
  };

  // left page: the month above the photograph, the programme name below it
  const photo = (k: number) => {
    const it = months[k];
    return (
      <div className="bk-photo" style={{ '--c': it.c } as React.CSSProperties}>
        <p className="bk-mon display">{mname(it.m)}</p>
        <div className="bk-arch">
          {Math.abs(k - cur) <= NEAR && <Image src={imgSrc(it.img)} alt={k === cur ? it.t.split(':')[0] : ''} fill sizes="(max-width: 767px) 130vw, 50vw" quality={74} style={{ objectPosition: `${OP[it.m - 1] ?? 50}% 50%` }} onError={retry(it.img)} />}
        </div>
        <p className="bk-prog display">{it.t.split(':')[0]}</p>
      </div>
    );
  };
  // right page: how long, what the journey is, the stops, the link
  const text = (k: number, flat = false) => {
    const it = months[k];
    const sub = it.t.split(':').slice(1).join(':').trim();
    const head = sub ? sub.charAt(0).toUpperCase() + sub.slice(1) : it.g;
    return (
      <div className="bk-text">
        <p className="bk-lab">{it.d} {en ? 'days' : 'дней'}</p>
        {head && <h3 className="bk-head display">{head}</h3>}
        {sub && it.g && <p className="bk-tag">{it.g}</p>}
        <p className="bk-lab bk-lab--r">{en ? 'On the route' : 'В маршруте'}</p>
        <ul className="bk-stops">{it.r.slice(0, 5).map((x) => <li key={x}>{x}</li>)}</ul>
        <Link className="alink bk-go" href={`/destinations/${it.s}`} tabIndex={flat || k === cur ? 0 : -1}>{en ? 'See the route' : 'Смотреть маршрут'} <span className="alink__arrow" aria-hidden="true">→</span></Link>
      </div>
    );
  };

  return (
    <div className="bk" ref={root}>
      <div className="bk__book" ref={book} role="group" aria-roledescription="book" aria-label={en ? 'Twelve months' : 'Двенадцать месяцев'}>
        <i className="bk__edge bk__edge--l" aria-hidden="true" />
        <i className="bk__edge bk__edge--r" aria-hidden="true" />
        <div className="bk__page bk__page--l" inert={cur !== 0}>{photo(0)}</div>
        <div className="bk__page bk__page--r" ref={last_} inert={cur !== N - 1}>{text(N - 1)}</div>
        {months.slice(0, N - 1).map((it, k) => (
          <div key={it.s} ref={(el) => { leaves.current[k] = el; }} className="bk__leaf" style={{ zIndex: 100 - k }}>
            <div className="bk__face bk__face--f" inert={k !== cur}>{text(k)}</div>
            <div className="bk__face bk__face--b" inert={k + 1 !== cur}>{photo(k + 1)}</div>
          </div>
        ))}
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
