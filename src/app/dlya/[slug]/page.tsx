import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { RequestForm } from '@/components/RequestForm';
import { Ticket } from '@/components/Ticket';
import { AUDIENCES, getAudience } from '@/lib/audiences';
import { getArticle } from '@/lib/blog';
import { catByCodes } from '@/lib/data';
import { site } from '@/lib/site';

export function generateStaticParams() { return AUDIENCES.map((a) => ({ slug: a.slug })); }

export async function generateMetadata({ params }: PageProps<'/dlya/[slug]'>): Promise<Metadata> {
  const { slug } = await params;
  const a = getAudience(slug);
  return a ? { title: a.seoTitle, description: a.description } : {};
}

export default async function Audience({ params }: PageProps<'/dlya/[slug]'>) {
  const { slug } = await params;
  const a = getAudience(slug);
  if (!a) notFound();
  const tours = catByCodes(a.tours);
  const others = AUDIENCES.filter((x) => x.slug !== a.slug);
  const more = a.read.map(getArticle).filter(Boolean);
  const url = `${site.url}/dlya/${a.slug}`;
  const toc = a.blocks.filter((b) => b.t === 'h2').map((b, i) => ({ id: `s-${i}`, text: (b as { text: string }).text }));
  let h = -1;
  const jsonLd = [
    { '@context': 'https://schema.org', '@type': 'WebPage', name: a.title, description: a.description, url, inLanguage: 'ru', about: { '@type': 'TravelAgency', name: site.name, url: site.url } },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [['Главная', '/'], ['Направления', '/destinations'], [a.title, `/dlya/${a.slug}`]].map(([name, p], i) => ({ '@type': 'ListItem', position: i + 1, name, item: `${site.url}${p === '/' ? '' : p}` })) },
    { '@context': 'https://schema.org', '@type': 'ItemList', name: a.toursHeading, itemListElement: tours.map((t, i) => ({ '@type': 'ListItem', position: i + 1, name: t.t, url: `${site.url}/destinations/${t.s}` })) },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: a.faq.map(([q, an]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: an } })) },
  ];
  return (
    <article className="art">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <header className="art__head wrap">
        <nav aria-label="Навигация" className="crumbs"><Link className="draw" href="/destinations">Направления</Link> <span aria-hidden="true">/</span> {a.label}</nav>
        <h1 className="display h-xl" data-split="lines" data-intro>{a.title}</h1>
        <p className="lede" data-reveal="up" data-intro data-delay="0.2">{a.lede}</p>
      </header>
      <div className="art__layout wrap g12">
        {toc.length > 2 && (
          <nav className="art__toc" aria-label="Содержание">
            <p className="footer__label">На странице</p>
            <ol>{toc.map((t) => <li key={t.id}><a className="draw" href={`#${t.id}`}>{t.text}</a></li>)}<li><a className="draw" href="#tury">{a.toursHeading}</a></li><li><a className="draw" href="#voprosy">Частые вопросы</a></li></ol>
          </nav>
        )}
        <div className="art__body">
          {a.blocks.map((b, i) => {
            if (b.t === 'h2') { h++; return <h2 key={i} id={`s-${h}`} className="display h-l">{b.text}</h2>; }
            if (b.t === 'p') return <p key={i}>{b.text}</p>;
            if (b.t === 'ul') return <ul key={i} className="tick">{b.items.map((x) => <li key={x}>{x}</li>)}</ul>;
            return <aside key={i} className="note">{b.text}</aside>;
          })}
          <h2 id="tury" className="display h-l">{a.toursHeading}</h2>
          <div className="tickets tickets--art">{tours.map((it) => <div key={it.s} className="tickets__cell"><Ticket it={it} sizes="(max-width: 767px) 92vw, 30vw" /></div>)}</div>
          <div className="art__cta">
            <p className="display h-m">Хотите, чтобы мы подобрали маршрут?</p>
            <Link className="btn" href="/contact#zayavka"><span className="btn__label">Оставить заявку</span><span className="btn__arrow" aria-hidden="true">→</span></Link>
          </div>
        </div>
      </div>

      <section className="faq section wrap g12" id="voprosy" aria-labelledby="faq-h">
        <h2 id="faq-h" className="display h-xl">Частые вопросы</h2>
        <div className="faq__list">
          {a.faq.map(([q, an]) => <details key={q}><summary className="display h-m">{q}</summary><p>{an}</p></details>)}
        </div>
      </section>

      <section className="pkg__request wrap g12" id="request" aria-labelledby="req-h">
        <div className="request__head">
          <h2 id="req-h" className="display h-xl">Рассчитать поездку</h2>
          <p className="muted">Напишите даты и число путешественников. Пришлём программу, отели и точную цену.</p>
        </div>
        <div className="request__form"><Suspense><RequestForm id="aud-form" /></Suspense></div>
      </section>

      <section className="posts section wrap" aria-labelledby="more-h">
        <h2 id="more-h" className="display h-xl">Читайте также</h2>
        <div className="posts__grid">
          {more.map((o) => (
            <Link key={o!.slug} href={`/blog/${o!.slug}`} className="post">
              <p className="post__tag">{o!.tag} · {o!.read} мин</p>
              <h3 className="display h-m post__title">{o!.title}</h3>
              <p className="post__lede">{o!.lede}</p>
            </Link>
          ))}
        </div>
        <p className="muted">Другие подборки: {others.map((x, i) => <span key={x.slug}>{i ? ', ' : ''}<Link className="ulink" href={`/dlya/${x.slug}`}>{x.label.toLowerCase()}</Link></span>)}.</p>
      </section>
    </article>
  );
}
