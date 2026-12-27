import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { Book, type BookMonth } from '@/components/Book';
import { EnquiryButton } from '@/components/Enquiry';
import { HeroPhoto } from '@/components/HeroPhoto';
import { Rail, type RailItem } from '@/components/Rail';
import { Tilt } from '@/components/Tilt';
import { T } from '@/components/Lang';
import { RequestForm } from '@/components/RequestForm';
import { catByCode, catalog } from '@/lib/data';
import { fmtPrice, imgSrc, site } from '@/lib/site';

// Each language home page names the other as its alternate, as hreflang requires. The English main site lists this page back.
export const metadata: Metadata = { alternates: { canonical: './', languages: { ru: site.url + '/', en: 'https://www.mnmtravels.com/', 'x-default': 'https://www.mnmtravels.com/' } } };

const WAYS: [string, string, string, string, string, string, string][] = [
  // [collection, ru title, ru line, en title, en line, cover code, link]
  ['group', 'Регулярные групповые туры', 'Еженедельные заезды круглый год', 'Regular group tours', 'Weekly departures all year round', 'MnM 1-01', '/destinations?c=group'],
  ['private', 'Индивидуальные туры', 'Ваши даты, ваш маршрут, ваш ритм', 'Private tours', 'Your dates, your route, your pace', 'MnM 4A-13', '/destinations?c=private'],
  ['12x', '12X INDIA', '12 месяцев. 12 путешествий. 12 граней Индии.', '12X INDIA', '12 months. 12 journeys. 12 faces of India.', 'MnM 2-01', '/destinations?c=12x'],
  ['festival', 'Фестивальные туры', 'Самые яркие праздники Индии', 'Festival tours', 'The brightest festivals of India', 'MnM 3-08', '/destinations?c=festival'],
  ['unique', 'Уникальные маршруты', 'По малоизвестным уголкам Индии', 'Unique routes', 'Through little-known corners of India', 'MnM 601', '/destinations?c=unique'],
  ['luxury', 'Путешествия класса люкс', 'Дворцы, роскошные отели и легендарные поезда', 'Luxury travel', 'Palaces, grand hotels and legendary trains', 'L4d-makharadz', '/luxury'],
  ['short', 'Короткие туры и экскурсии', 'От одного до трёх дней', 'Short tours and excursions', 'From one to three days', '7-01', '/destinations?c=short'],
  ['neighbors', 'Комбинированные туры', 'Несколько стран в одном путешествии', 'Combined tours', 'Several countries in one journey', 'MnM 10-01', '/destinations?c=neighbors'],
];
const FIRST: [string, string, string, string, string, string, string, string, string, number, number][] = [
  // [kicker ru, kicker en, ru title, en title, ru text, en text, image, href, cta ru ... see render]
  ['Впервые в Индии', 'First time in India', 'Золотой треугольник и его продолжения', 'The Golden Triangle and beyond', 'Знакомство с классической Индией, экскурсии и пляжный отдых', 'A first look at classic India: sightseeing and a few days at the beach', '48809b2661', '/destinations?c=group', 'Выбрать тур', 1600, 1200],
  ['Снова в Индию', 'Back in India', 'Откройте другую Индию', 'Discover another India', 'Раджастхан, Керала, Гималаи и другие удивительные регионы', 'Rajasthan, Kerala, the Himalaya and other remarkable regions', '51f95228b9', '/destinations?c=private', 'Смотреть туры', 1400, 875],
  ['Программа года 2027', 'Programme of 2027', 'Зима — Гуджарат', 'Winter: Gujarat', 'Львы, храмы, пляжи и фестиваль воздушных змеев', 'Lions, temples, beaches and the kite festival', 'cefb50b8f9', '/destinations/gudzharat-lvy-khramy-plyazhi-i-festival-vozdushnykh-2-01', 'Подробнее', 1400, 738],
  ['Программа года 2027', 'Programme of 2027', 'Лето — Легендарные Гималаи', 'Summer: the legendary Himalaya', 'Горные долины, древние монастыри и священные города', 'Mountain valleys, ancient monasteries and sacred cities', 'fe57f3651b', '/destinations/legendarnye-gimalai-kharidvar-rishikesh-2-05', 'Подробнее', 1400, 937],
];
const FIRST_EN_CTA: Record<string, string> = { 'Выбрать тур': 'Choose a tour', 'Смотреть туры': 'See the tours', 'Подробнее': 'Details' };
const BEYOND: [string, string, string, string][] = [
  ['Тибет', 'Tibet', 'Монастыри и священные озёра', 'Monasteries and sacred lakes'],
  ['Шри-Ланка', 'Sri Lanka', 'Чайные плантации, древние города и океан', 'Tea estates, ancient cities and the ocean'],
  ['Мальдивы', 'Maldives', 'Бирюзовые лагуны и уединённые виллы', 'Turquoise lagoons and secluded villas'],
  ['Маврикий', 'Mauritius', 'Тропическая природа и белоснежные пляжи', 'Tropical nature and white beaches'],
  ['Сейшельские острова', 'Seychelles', 'Гранитные скалы и заповедные пляжи', 'Granite rocks and protected beaches'],
  ['Мадагаскар', 'Madagascar', 'Баобабы, лемуры и удивительная природа', 'Baobabs, lemurs and remarkable wildlife'],
];

export default function Home() {
  const months = catalog.items.filter((i) => i.c === '12x').sort((a, b) => a.m[0] - b.m[0]);
  const bookMonths: BookMonth[] = months.map((it) => ({ s: it.s, m: it.m[0], t: it.t, g: it.g, d: it.d, r: it.r, img: it.cv, c: it.cc }));
  const rail: RailItem[] = WAYS.map(([c, tr, dr, te, de, code, href]) => ({ href, ru: tr, en: te, dru: dr, den: de, img: (catByCode(code) || catalog.items.find((x) => x.c === c))!.cv }));
  const total = catalog.items.length;
  const nb = catalog.items.filter((i) => i.c === 'neighbors');
  const nepal = nb.filter((i) => i.r[0] === 'Катманду'), bhutan = nb.filter((i) => i.r[0] === 'Паро');
  const lowest = (xs: typeof nb) => Math.min(...xs.filter((i) => i.p && i.p.c === 'USD').map((i) => i.p!.v));
  const NEIGH = [
    { k: 'nepal', ru: 'Непал', en: 'Nepal', dru: 'Величие Гималаев и древние храмы', den: 'The grandeur of the Himalaya and ancient temples', xs: nepal },
    { k: 'bhutan', ru: 'Бутан', en: 'Bhutan', dru: 'Королевство счастья и буддийских традиций', den: 'The kingdom of happiness and Buddhist tradition', xs: bhutan },
  ];
  return (
    <>
      <section className="hero" data-chapter="Начало" aria-labelledby="hero-title">
        <div className="hero__copy">
          <p className="eyebrow"><T ru="Принимающая компания из Дели • с" en="A host company in Delhi • since" /> {site.since} <T ru="года" en="" /></p>
          <h1 id="hero-title" className="display hero__title"><T ru="Индия" en="India," /> <em><T ru="из первых рук" en="first-hand" /></em></h1>
          <p className="lede"><T ru="Мы сами создаём маршруты, сочетая знаменитые достопримечательности с малоизвестными уголками Индии. Продумываем каждую деталь, бережём ваше время и учитываем ваш бюджет. Путешествуйте с нами круглый год в сопровождении русскоговорящих гидов." en="We design the routes ourselves, combining the famous sights with little-known corners of India. We think through every detail, save your time and respect your budget. Travel with us all year round with Russian-speaking guides." /></p>
          <div className="hero__cta">
            <Link className="btn" href="/destinations"><span className="btn__label"><T ru="Выбрать тур" en="Choose a tour" /></span><span className="btn__arrow" aria-hidden="true">→</span></Link>
          </div>
          <ul className="hero__ticks"><li><T ru="Туры круглый год" en="Tours all year" /></li><li><T ru="Русскоговорящие гиды" en="Russian-speaking guides" /></li><li><T ru="Индивидуально и в группе" en="Private and group" /></li></ul>
        </div>
        <HeroPhoto />
        <p className="hero__scroll" aria-hidden="true"><span><T ru="листайте" en="scroll" /></span><i /></p>
      </section>

      <ul className="facts wrap" aria-label="Коротко о компании">
        <li><b className="facts__n" data-count={site.since}>{site.since}</b><span className="facts__l"><T ru="Год основания" en="Founded" /></span><span className="facts__h"><T ru="Министерство туризма Индии" en="Ministry of Tourism, India" /></span><span className="facts__d"><T ru="Официальное признание Министерства туризма Индии" en="Official recognition by the Ministry of Tourism of India" /></span></li>
        <li><b className="facts__n" data-count={total}>{total}</b><span className="facts__l"><T ru="Туристических программ" en="Tour programmes" /></span><span className="facts__h">IATO</span><span className="facts__d"><T ru="Член Индийской ассоциации туроператоров" en="Member of the Indian Association of Tour Operators" /></span></li>
        <li><b className="facts__n" data-count="12">12</b><span className="facts__l"><T ru="Авторских маршрутов 12X INDIA" en="12X INDIA routes of our own" /></span><span className="facts__h">Tripadvisor</span><span className="facts__d"><T ru="Награда «Выбор путешественников» — 2025 и 2026 гг." en="Travellers’ Choice award, 2025 and 2026" /></span></li>
        <li><b className="facts__n"><T ru="Круглый год" en="All year" /></b><span className="facts__l"><T ru="Еженедельные групповые заезды" en="Weekly group departures" /></span><span className="facts__h">«Мир наизнанку»</span><span className="facts__d"><T ru="Участие в организации съёмок индийского цикла с Дмитрием Комаровым в 2011 году" en="Helped organise the filming of the India series with Dmitry Komarov, 2011" /></span></li>
      </ul>

      <section className="section wrap" data-chapter="Туры" aria-labelledby="ways-title">
        <h2 id="ways-title" className="display h-xl" data-words><T ru="Выберите своё путешествие" en="Choose your journey" /></h2>
        <Rail items={rail} />
        <p className="ways__more"><Link className="alink" href="/destinations"><T ru="Смотреть все туры" en="See all tours" /> <span className="alink__arrow" aria-hidden="true">→</span></Link></p>
      </section>

      <section className="section wrap" data-chapter="Отдых" aria-labelledby="well-title">
        <p className="eyebrow"><T ru="Отдых и оздоровление" en="Rest and wellbeing" /></p>
        <h2 id="well-title" className="display h-xl" data-words><T ru="Время для себя" en="Time for yourself" /></h2>
        <div className="well">
          <Link href="/destinations?t=2" className="wcard">
            <span className="wcard__img"><Image src={imgSrc('5dd467ba60')} alt="Пляж Палолем в Южном Гоа" fill sizes="(max-width: 767px) 92vw, 46vw" quality={70} /></span>
            <span className="eyebrow"><T ru="Пляжный отдых" en="Beach holidays" /></span>
            <span className="wcard__d"><T ru="От живописных пляжей Индии и Шри-Ланки до тропических островов Индийского океана. Выберите самостоятельный пляжный отдых или завершите экскурсионное путешествие несколькими днями у моря." en="From the picturesque beaches of India and Sri Lanka to the tropical islands of the Indian Ocean. Choose a beach holiday on its own, or finish a sightseeing trip with a few days by the sea." /></span>
            <span className="alink"><T ru="Выбрать направление" en="Choose a destination" /> <span className="alink__arrow" aria-hidden="true">→</span></span>
          </Link>
          <Link href="/destinations/kerala-zavodi-chaynye-plantatsii-i-ayurveda-b12" className="wcard">
            <span className="wcard__img"><Image src={imgSrc('ab385d74b4')} alt="Чайные плантации Кералы" fill sizes="(max-width: 767px) 92vw, 46vw" quality={70} /></span>
            <span className="eyebrow"><T ru="Аюрведа и оздоровление" en="Ayurveda and wellness" /></span>
            <span className="wcard__d"><T ru="Откройте для себя древние традиции аюрведы, оздоровительные программы и йогу в окружении природы Индии и Шри-Ланки." en="Discover the ancient traditions of Ayurveda, wellness programmes and yoga amid the nature of India and Sri Lanka." /></span>
            <span className="alink"><T ru="Подобрать программу" en="Find a programme" /> <span className="alink__arrow" aria-hidden="true">→</span></span>
          </Link>
        </div>
      </section>

      <section className="section wrap" data-chapter="Месяцы" aria-labelledby="portal-title" id="god">
        <p className="eyebrow"><T ru="Фирменная коллекция Monks & Monkeys" en="The Monks & Monkeys signature collection" /></p>
        <h2 id="portal-title" className="display h-xl" data-words><T ru="12 месяцев. 12 путешествий. 12 граней Индии." en="12 months. 12 journeys. 12 faces of India." /></h2>
        <p className="muted book__lede"><T ru="Индия настолько многогранна, что одной поездки всегда мало. Мы создали 12 авторских групповых путешествий — по одному на каждый месяц года. Каждый маршрут продуман так, чтобы познакомить вас с регионом в то время, когда он особенно прекрасен." en="India is so many-sided that one trip is never enough. We made 12 group journeys of our own, one for every month. Each route is planned to show you a region at the time it is at its best." /></p>
        <Book months={bookMonths} />
      </section>

      <section className="section wrap neigh" data-chapter="Соседи" aria-labelledby="neigh-title">
        <div className="neigh__head">
          <p className="eyebrow"><T ru="За пределами Индии" en="Beyond India" /></p>
          <h2 id="neigh-title" className="display h-xl" data-words><T ru="От Гималаев до Индийского океана" en="From the Himalaya to the Indian Ocean" /></h2>
          <p className="muted"><T ru="От древних монастырей Гималаев до тропических островов Индийского океана. Отправляйтесь в самостоятельное путешествие по выбранной стране или объедините несколько направлений в одном маршруте вместе с Monks & Monkeys." en="From ancient Himalayan monasteries to tropical islands of the Indian Ocean. Travel to one country on its own, or combine several in one route with Monks & Monkeys." /></p>
          <Link className="alink" href="/destinations?c=neighbors"><T ru="Посмотреть комбинированные туры" en="See the combined tours" /> <span className="alink__arrow" aria-hidden="true">→</span></Link>
        </div>
        <div className="neigh__cards">
          {NEIGH.map((n) => (
            <Tilt key={n.k} className="ncard">
              <Link href={`/destinations?c=neighbors`}>
                <div className="ncard__img" data-z="0"><Image src={imgSrc(n.xs[0].cv)} alt="" fill sizes="(max-width: 767px) 80vw, 30vw" quality={72} /></div>
                <div className="ncard__body" data-z="46">
                  <h3 className="display"><T ru={n.ru} en={n.en} /></h3>
                  <p><T ru={n.dru} en={n.den} /></p>
                  <span className="ncard__meta">{n.xs.length} <T ru="программ" en="programmes" /> · <T ru="от" en="from" /> {fmtPrice('USD', lowest(n.xs))}</span>
                </div>
              </Link>
            </Tilt>
          ))}
        </div>
        <ul className="beyond" aria-label="Другие направления">
          {BEYOND.map(([r, e, dr, de]) => (
            <li key={r}><EnquiryButton className="beyond__row"><span className="beyond__n display"><T ru={r} en={e} /></span><span className="beyond__d"><T ru={dr} en={de} /></span><span className="beyond__go"><T ru="Узнать маршрут" en="Ask for a route" /> <span aria-hidden="true">→</span></span></EnquiryButton></li>
          ))}
        </ul>
      </section>

      <section className="section wrap" data-chapter="Выбор" aria-labelledby="first-title">
        <h2 id="first-title" className="display h-xl" data-words><T ru="В Индию — впервые или снова?" en="India: the first time, or again?" /></h2>
        <p className="muted first__lede"><T ru="Собираетесь в Индию впервые или уже успели влюбиться в эту страну? Откройте для себя новые маршруты и познакомьтесь с нашими особыми рекомендациями на этот год." en="Going to India for the first time, or already in love with it? Find new routes and our recommendations for this year." /></p>
        <ul className="first" data-stagger>
          {FIRST.map(([kr, ke, tr, te, dr, de, img, href, cta, w, h]) => (
            <li key={tr}>
              <Link href={href} className="fcard">
                <span className="fcard__img"><Image src={imgSrc(img)} alt="" width={w} height={h} sizes="(max-width: 767px) 80vw, 24vw" quality={70} /></span>
                <span className="eyebrow"><T ru={kr} en={ke} /></span>
                <span className="fcard__t display"><T ru={tr} en={te} /></span>
                <span className="fcard__d muted"><T ru={dr} en={de} /></span>
                <span className="alink"><T ru={cta} en={FIRST_EN_CTA[cta]} /> <span className="alink__arrow" aria-hidden="true">→</span></span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="section wrap why-teaser" data-chapter="О нас" aria-labelledby="why-title">
        <p className="eyebrow"><T ru="О компании" en="About the company" /></p>
        <h2 id="why-title" className="display h-xl" data-words><T ru="Почему выбирают Monks & Monkeys Travels?" en="Why choose Monks & Monkeys Travels?" /></h2>
        <p className="muted"><T ru="Основатели, восемь причин, как проходит бронирование и советы для поездки — на отдельной странице." en="The founders, eight reasons, how booking works and travel tips are on a page of their own." /></p>
        <Link className="btn" href="/about"><span className="btn__label"><T ru="О компании" en="About the company" /></span><span className="btn__arrow" aria-hidden="true">→</span></Link>
      </section>

      <section className="section wrap g12 request" data-chapter="Заявка" id="zayavka" aria-labelledby="req-title">
        <div className="request__head">
          <h2 id="req-title" className="display h-xl" data-words><T ru="Давайте спланируем ваше путешествие" en="Let us plan your journey" /></h2>
          <p className="muted"><T ru="Расскажите нам о своих интересах, пожеланиях и планах. Даже если вы ещё не определились с маршрутом или датами поездки, наши специалисты помогут выбрать направление и подготовят индивидуальное предложение." en="Tell us about your interests, wishes and plans. Even if you have not yet chosen a route or dates, our specialists will help you pick a destination and prepare an individual offer." /></p>
          <p className="eyebrow"><T ru="Консультация на русском языке" en="Consultation in Russian" /></p>
          <ul className="direct">
            <li><a className="alink" href={site.whatsapp} target="_blank" rel="noopener noreferrer"><T ru="Написать в WhatsApp" en="Message on WhatsApp" /> <span className="alink__arrow" aria-hidden="true">→</span></a></li>
            <li><a className="alink" href={site.phoneHref}><T ru="Позвонить" en="Call" />: {site.phone}</a></li>
          </ul>
        </div>
        <div className="request__form"><RequestForm id="request" /></div>
      </section>
    </>
  );
}
