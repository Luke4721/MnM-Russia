'use client';
// Each office number with every way to reach it: call, WhatsApp, Telegram, Viber.
import { T } from './Lang';
import { site } from '@/lib/site';

const I = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;
const ICONS = {
  call: <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z" />,
  chat: <path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 21l2-5.4A8.5 8.5 0 1 1 21 11.5z" />,
  send: <><path d="M22 2 11 13" /><path d="M22 2 15 22l-4-9-9-4z" /></>,
  bubble: <><path d="M21 15a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /><path d="M8 9h8M8 13h5" /></>,
};
const Ic = ({ k }: { k: keyof typeof ICONS }) => <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" {...I}>{ICONS[k]}</svg>;

export function ReachNumbers() {
  return (
    <ul className="numbers">
      {[site.mobile, site.mobile2].map((n) => {
        const d = n.replace(/\D/g, '');
        const act = [
          { k: 'call', l: 'Call', h: `tel:+${d}` },
          { k: 'chat', l: 'WhatsApp', h: `https://wa.me/${d}` },
          { k: 'send', l: 'Telegram', h: `https://t.me/+${d}` },
          { k: 'bubble', l: 'Viber', h: `viber://chat?number=%2B${d}` },
        ] as const;
        return (
          <li key={n}>
            <b>{n}</b>
            <span className="numbers__row">
              {act.map((a) => (
                <a key={a.l} href={a.h} {...(a.h.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})} aria-label={`${a.l} ${n}`} title={`${a.l} ${n}`}><Ic k={a.k} /><span>{a.k === 'call' ? <T ru="Звонок" en="Call" /> : a.l}</span></a>
              ))}
            </span>
          </li>
        );
      })}
      <li className="numbers__office"><a href={site.phoneHref}><T ru="Офис в Дели" en="Delhi office" /> {site.phone}</a></li>
    </ul>
  );
}
