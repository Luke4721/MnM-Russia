'use client';
// The hero window: five Indias in turn. Each change also tells the 3D castle to show the same photograph in its far window.
import Image from 'next/image';
import { useEffect, useState } from 'react';
import { useLang } from './Lang';
import { imgSrc } from '@/lib/site';

const SLIDES = [
  { id: '48809b2661', w: 1600, h: 1200, c: '#717b85', ru: 'Агра, Тадж-Махал утром', en: 'Agra, the Taj Mahal in the morning', alt: 'Тадж-Махал в Агре утром' },
  { id: '023dfd984a', w: 1600, h: 1067, c: '#b68524', ru: 'Варанаси, вечерняя арати на Ганге', en: 'Varanasi, the evening aarti on the Ganges', alt: 'Вечерняя церемония арати на Ганге в Варанаси' },
  { id: '00744c3a9e', w: 1400, h: 1050, c: '#80887f', ru: 'Керала, плавучий дом на заводях Аллеппи', en: 'Kerala, a houseboat on the Alleppey backwaters', alt: 'Плавучий дом на заводях Аллеппи в Керале' },
  { id: 'fe57f3651b', w: 1400, h: 937, c: '#577183', ru: 'Гималаи, вершины Нанда-Деви и Трисул', en: 'The Himalaya, Nanda Devi and Trisul', alt: 'Гималайские вершины Нанда-Деви и Трисул' },
  { id: 'cc4345c9c3', w: 1400, h: 1024, c: '#8a7a68', ru: 'Тамилнад, храмовые башни Мадурая', en: 'Tamil Nadu, the temple towers of Madurai', alt: 'Гопурам храма Минакши в Мадурае' },
];
const EVERY = 6000;

export function HeroPhoto() {
  const { lang } = useLang();
  const [i, setI] = useState(0);
  const [seen, setSeen] = useState([0]);
  const [auto, setAuto] = useState(false);

  useEffect(() => { setAuto(!matchMedia('(prefers-reduced-motion: reduce)').matches); }, []);
  useEffect(() => {
    if (!auto) return;
    const t = setInterval(() => { if (!document.hidden) setI((n) => (n + 1) % SLIDES.length); }, EVERY);
    return () => clearInterval(t);
  }, [auto, i]);
  useEffect(() => {
    setSeen((s) => (s.includes(i) ? s : [...s, i]));
    const { id, w, h } = SLIDES[i];
    dispatchEvent(new CustomEvent('castle-img', { detail: { id, w, h } }));
  }, [i]);

  const cur = SLIDES[i];
  return (
    <div className="hero__photo">
      <div className="bloom hero__stack" style={{ '--c': cur.c } as React.CSSProperties}>
        {SLIDES.map((s, k) => seen.includes(k) && (
          <Image key={s.id} className={`zoom hero__slide ${k === i ? 'on' : ''}`} src={imgSrc(s.id)} alt={k === i ? s.alt : ''} fill sizes="(max-width: 767px) 82vw, 40vw" priority={k === 0} quality={72} />
        ))}
      </div>
      <p className="hero__cap" aria-live="polite">{lang === 'en' ? cur.en : cur.ru}</p>
      <div className="hero__dots" role="group" aria-label={lang === 'en' ? 'Hero photographs' : 'Фотографии'}>
        {SLIDES.map((s, k) => <button key={s.id} type="button" aria-label={String(k + 1)} aria-pressed={k === i} onClick={() => { setI(k); setAuto(false); }} />)}
      </div>
    </div>
  );
}
