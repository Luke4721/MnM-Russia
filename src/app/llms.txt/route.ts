import { AUDIENCES } from '@/lib/audiences';
import { articles } from '@/lib/blog';
import { catalog } from '@/lib/data';
import { COLLECTIONS, COLLECTION_ORDER, dayWord, fmtPrice, site } from '@/lib/site';

export const dynamic = 'force-static';

// Plain-text guide for AI assistants (llms.txt convention): who we are, what we sell, where the facts are.
export function GET() {
  const tours = COLLECTION_ORDER.map((c) => {
    const items = catalog.items.filter((i) => i.c === c);
    return `### ${COLLECTIONS[c].name}\n${COLLECTIONS[c].blurb}\n${items.map((i) => `- [${i.t}](${site.url}/destinations/${i.s}): ${dayWord(i.d)}${i.p ? `, от ${fmtPrice(i.p.c, i.p.v)}` : ', цена по запросу'}`).join('\n')}`;
  }).join('\n\n');
  const body = `# ${site.name} (${site.brand}), Russian-language site

> Russian-language tours of India, Nepal and Bhutan from a Delhi-based host tour operator, founded in ${site.since}. Russian-speaking guides, small groups, individual routes. English site: https://www.mnmtravels.com/

${site.description}

Office: ${site.office}. Phone: ${site.phone}. Email: ${site.email}. WhatsApp and Telegram: ${site.mobile}.
Member of IATO (Indian Association of Tour Operators). Prices are shown in USD or RUB; many individual programs are priced on request.

## Pages
- [Направления](${site.url}/destinations): ${catalog.items.length} programs with filters by month, length and theme
- [Люкс и поезда](${site.url}/luxury): Maharajas' Express, Palace on Wheels, Deccan Odyssey
- [О нас](${site.url}/about)
- [Контакты и заявка](${site.url}/contact): contact details, FAQ and request form
- [Блог](${site.url}/blog)

## Подборки по типу путешественника
${AUDIENCES.map((a) => `- [${a.title}](${site.url}/dlya/${a.slug}): ${a.description}`).join('\n')}

## Статьи
${articles().map((a) => `- [${a.title}](${site.url}/blog/${a.slug}): ${a.lede}`).join('\n')}

## Программы
${tours}
`;
  return new Response(body, { headers: { 'content-type': 'text/plain; charset=utf-8' } });
}
