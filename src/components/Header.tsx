'use client';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { HEAD_NAV, site } from '@/lib/site';
import { Enquiry, openEnquiry } from './Enquiry';
import { LangToggle, T, useLang } from './Lang';

/** "Связаться с нами": every way to reach the office in one dropdown. */
function Contact() {
  const ref = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const off = (e: Event) => { if (!(e.target instanceof Node && ref.current?.contains(e.target))) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); ref.current?.querySelector('button')?.focus(); } };
    addEventListener('pointerdown', off); addEventListener('keydown', esc);
    return () => { removeEventListener('pointerdown', off); removeEventListener('keydown', esc); };
  }, [open]);
  const tel = (n: string) => 'tel:+' + n.replace(/\D/g, '');
  return (
    <div ref={ref} className="header__phone reach">
      <button type="button" className="reach__btn" aria-expanded={open} aria-controls={open ? 'contact-list' : undefined} onClick={() => setOpen((o) => !o)}><T ru="Связаться с нами" en="Contact us" /></button>
      {open && (
        <ul id="contact-list" className="reach__list">
          <li><a href={site.phoneHref}><b><T ru="Офис в Дели" en="Delhi office" /></b>{site.phone}</a></li>
          <li><a href={site.whatsapp} target="_blank" rel="noopener noreferrer"><b>WhatsApp</b>{site.mobile}</a></li>
          <li><a href={site.telegram} target="_blank" rel="noopener noreferrer"><b>Telegram</b>{site.mobile}</a></li>
          <li><a href={tel(site.mobile2)}><b><T ru="Телефон" en="Phone" /></b>{site.mobile2}</a></li>
        </ul>
      )}
    </div>
  );
}

export function Header() {
  const path = usePathname();
  const { lang } = useLang();
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);

  const [solid, setSolid] = useState(false);
  useEffect(() => { const f = () => setSolid(scrollY > 40); f(); addEventListener('scroll', f, { passive: true }); return () => removeEventListener('scroll', f); }, []);
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); button.current?.focus(); } };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [open]);

  const current = (href: string) => path.startsWith(href);
  const name = (n: { label: string; en: string }) => (lang === 'en' ? n.en : n.label);
  return (
    <header className={`site-header ${solid || open ? 'is-solid' : ''} ${open ? 'menu-open' : ''}`}>
      <Link className="brand" href="/" aria-current={path === '/' ? 'page' : undefined}>
        <Image src="/brand/logo.png" alt="" width={34} height={39} priority />
        <span className="brand__text"><span className="brand__name">Monks &amp; Monkeys</span><span className="brand__sub">Travels</span></span>
      </Link>
      <nav data-lenis-prevent aria-label="Разделы" className={`site-nav ${open ? 'is-open' : ''}`} id="site-nav">
        <ul>
          {HEAD_NAV.map((n) => (
            <li key={n.href} className={n.sub ? 'has-sub' : undefined}>
              <Link className="draw" href={n.href} aria-current={current(n.href) ? 'page' : undefined}>{name(n)}</Link>
              {n.sub && <ul className="sub">{n.sub.map((s) => <li key={s.href}><Link href={s.href} aria-current={path.startsWith(s.href) ? 'page' : undefined}>{name(s)}</Link></li>)}</ul>}
            </li>
          ))}
        </ul>
        <div className="nav-extra">
          <button type="button" className="btn" onClick={() => { setOpen(false); openEnquiry(); }}><span className="btn__label"><T ru="Оставить заявку" en="Send an enquiry" /></span></button>
          <ul>
            <li><a href={site.phoneHref}>{site.phone}</a></li>
            <li><a href={site.whatsapp} target="_blank" rel="noopener noreferrer">WhatsApp {site.mobile}</a></li>
            <li><a href={site.telegram} target="_blank" rel="noopener noreferrer">Telegram</a></li>
          </ul>
        </div>
      </nav>
      <div className="header__right">
        <LangToggle />
        <Contact />
        <button type="button" className="btn btn--small" onClick={() => openEnquiry()}><span className="btn__label"><T ru="Оставить заявку" en="Send an enquiry" /></span></button>
        <button ref={button} className="menu-btn" aria-expanded={open} aria-controls="site-nav" onClick={() => setOpen((o) => !o)}>{open ? (lang === 'en' ? 'Close' : 'Закрыть') : (lang === 'en' ? 'Menu' : 'Меню')}</button>
      </div>
      <Enquiry />
    </header>
  );
}
