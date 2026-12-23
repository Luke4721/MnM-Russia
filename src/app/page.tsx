import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { Bloom } from '@/components/Bloom';
import { EnquiryButton } from '@/components/Enquiry';
import { HeroPhoto } from '@/components/HeroPhoto';
import { Tilt } from '@/components/Tilt';
import { T } from '@/components/Lang';
import { RequestForm } from '@/components/RequestForm';
import { Ticket } from '@/components/Ticket';
import { articles } from '@/lib/blog';
import { catByCode, catByCodes, catalog, heroImgs } from '@/lib/data';
import { MONTHS, fmtPrice, imgSrc, site } from '@/lib/site';

// Each language home page names the other as its alternate, as hreflang requires. The English main site lists this page back.
export const metadata: Metadata = { alternates: { canonical: './', languages: { ru: site.url + '/', en: 'https://www.mnmtravels.com/', 'x-default': 'https://www.mnmtravels.com/' } } };

const STEPS = [
  ['Заявка', 'Напишите, когда можете поехать и что хотите увидеть. Пришлём программу, отели и цену на ваши даты.', 'Request', 'Tell us when you can travel and what you want to see. We send a programme, hotels and a price for your dates.'],
  ['Виза', 'Поможем с электронной визой. Нужны загранпаспорт, фото и анкета; месячную визу обычно рассматривают около 72 часов.', 'Visa', 'We help with the e-visa. You need a passport, a photo and a form; a one-month visa is usually processed in about 72 hours.'],
  ['Встреча', 'В аэропорту Дели вас ждёт представитель с табличкой Monks & Monkeys Travels и вашей фамилией.', 'Arrival', 'A representative waits at Delhi airport with a Monks & Monkeys Travels sign and your surname.'],
  ['Дорога', 'Русскоговорящий гид, транспорт с кондиционером, отели у памятников, налоги и парковки уже в цене.', 'The road', 'A Russian-speaking guide, air-conditioned transport, hotels near the monuments, taxes and parking all included.'],
];
const WHY = [
  ['Собственные авторские маршруты', 'Мы самостоятельно разрабатываем наши программы. За годы работы создали обширную коллекцию путешествий — от классических маршрутов до уникальных экспедиций в малоизвестные уголки Индии.', 'Our own routes', 'We design every programme ourselves. Over the years we have built a large collection, from the classic routes to expeditions into little-known corners of India.'],
  ['Новаторский подход', 'Фестивальные туры, эксклюзивная коллекция 12X INDIA, необычные маршруты и новые направления — мы постоянно ищем и создаём новые возможности для знакомства с Индией.', 'A fresh approach', 'Festival tours, the exclusive 12X INDIA collection, unusual routes and new destinations: we keep finding new ways to get to know India.'],
  ['Знание Индии из первых рук', 'Один из основателей компании начинал свой путь в туризме с работы гидом и по сей день лично сопровождает отдельные группы. Этот практический опыт лежит в основе наших программ.', 'India first-hand', 'One of our founders began as a guide and still leads some groups in person. That hands-on experience is the base of our programmes.'],
  ['Понимаем вас с полуслова', 'Более восьми лет жизни и учёбы одного из основателей компании в русскоязычной среде помогают нам лучше понимать культуру, привычки и ожидания наших гостей.', 'We understand you', 'More than eight years that one of our founders lived and studied in a Russian-speaking environment help us understand our guests’ culture, habits and expectations.'],
  ['Ценим ваше время и деньги', 'Грамотная логистика, удобное расположение отелей, скоростные поезда и продуманная последовательность экскурсий позволяют увидеть больше, сократить время в дороге и избежать лишних расходов.', 'We value your time and money', 'Smart logistics, well-placed hotels, fast trains and a carefully ordered programme let you see more, spend less time on the road and avoid extra costs.'],
  ['Опытные русскоговорящие гиды', 'Мы тщательно подбираем гидов, учитывая их знания, опыт, владение русским языком и умение интересно рассказывать об истории, культуре и современной жизни Индии.', 'Experienced Russian-speaking guides', 'We choose guides for their knowledge, experience, command of Russian and the gift of telling the story of India’s history, culture and present-day life.'],
  ['Поддержка на русском языке 24/7', 'На протяжении всего путешествия вы можете круглосуточно связаться напрямую с нашей русскоговорящей командой в Индии — без посредников и языковых барьеров.', 'Support in Russian, 24/7', 'Throughout the trip you can reach our Russian-speaking team in India at any hour, with no middlemen and no language barrier.'],
  ['Личная ответственность руководства', 'Руководители компании лично участвуют в организации путешествий и оперативно подключаются к решению возникающих вопросов. По предварительной договорённости возможно личное сопровождение особо важных гостей.', 'Management takes it personally', 'The company’s directors take part in organising trips and step in quickly when a question comes up. By prior arrangement, VIP guests can be accompanied personally.'],
];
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
const MONTHS_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
// Muted warm washes for the month journey: one family, so the page never shouts.
const TINTS = ['#f3e5d0', '#f4e1c9', '#f3ddc9', '#f0d9cc', '#ecdcc9', '#e8dcc6', '#e6dccb', '#ebdcc9', '#f0dec6', '#f1dbc0', '#f0d6bb', '#edd2c0'];

export default function Home() {
  const months = catalog.items.filter((i) => i.c === '12x').sort((a, b) => a.m[0] - b.m[0]);
  const featured = catByCodes(['MnM 3-08', 'MnM 1-01', 'MnM 2-08']);
  const posts = articles().slice(0, 3);
  const total = catalog.items.length;
  const portal = heroImgs[1];
  const nb = catalog.items.filter((i) => i.c === 'neighbors');
  const nepal = nb.filter((i) => i.r[0] === 'Катманду'), bhutan = nb.filter((i) => i.r[0] === 'Паро');
  const lowest = (xs: typeof nb) => Math.min(...xs.filter((i) => i.p && i.p.c === 'USD').map((i) => i.p!.v));
  const NEIGH = [
    { k: 'nepal', ru: 'Непал', en: 'Nepal', dru: 'Величие Гималаев и древние храмы', den: 'The grandeur of the Himalaya and ancient temples', xs: nepal },
    { k: 'bhutan', ru: 'Бутан', en: 'Bhutan', dru: 'Королевство счастья и буддийских традиций', den: 'The kingdom of happiness and Buddhist tradition', xs: bhutan },
  ];
  const cols = months.map((it) => TINTS[it.m[0] - 1]).join(',');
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

      <div className="marquee" aria-hidden="true">
        <div className="marquee__in">{[0, 1].map((k) => <span key={k}>Дели · Агра · Джайпур · Варанаси · Керала · Раджастхан · Гоа · Ладакх · Ришикеш · Удайпур · Кхаджурахо · Амритсар · </span>)}</div>
      </div>

      <dl className="band wrap">
        <div><dt data-count={site.since}>{site.since}</dt><dd><T ru="Год основания" en="Founded" /></dd><dd className="band__proof"><T ru="Принимающая компания из Дели" en="A host company in Delhi" /></dd></div>
        <div><dt data-count={total}>{total}</dt><dd><T ru="Туристических программ" en="Tour programmes" /></dd><dd className="band__proof"><T ru="Считаем по программам в каталоге" en="Counted from the catalogue" /></dd></div>
        <div><dt data-count="12">12</dt><dd><T ru="Авторских маршрутов 12X INDIA" en="12X INDIA routes of our own" /></dd><dd className="band__proof"><T ru="По одному на каждый месяц" en="One for every month" /></dd></div>
        <div><dt className="band__word"><T ru="Круглый год" en="All year" /></dt><dd><T ru="Еженедельные групповые заезды" en="Weekly group departures" /></dd><dd className="band__proof"><T ru="Классический тур состоится даже для одного гостя" en="The classic tour runs even for one guest" /></dd></div>
      </dl>
      <ul className="proof wrap" aria-label="Признание и членство">
        <li><b><T ru="Министерство туризма Индии" en="Ministry of Tourism, India" /></b><span><T ru="Официальное признание Министерства туризма Индии" en="Official recognition by the Ministry of Tourism of India" /></span></li>
        <li><b>IATO</b><span><T ru="Член Индийской ассоциации туроператоров" en="Member of the Indian Association of Tour Operators" /></span></li>
        <li><b>Tripadvisor</b><span><T ru="Награда «Выбор путешественников» — 2025 и 2026 гг." en="Travellers’ Choice award, 2025 and 2026" /></span></li>
        <li><b>«Мир наизнанку»</b><span><T ru="Участие в организации съёмок индийского цикла с Дмитрием Комаровым в 2011 году" en="Helped organise the filming of the India series with Dmitry Komarov, 2011" /></span></li>
      </ul>

      <section className="section wrap" data-chapter="Туры" aria-labelledby="ways-title">
        <h2 id="ways-title" className="display h-xl" data-words><T ru="Выберите своё путешествие" en="Choose your journey" /></h2>
        <ul className="ways" data-stagger>
          {WAYS.map(([c, tr, dr, te, de, code, href]) => {
            const it = catByCode(code) || catalog.items.find((x) => x.c === c);
            return (
              <li key={c}>
                <Link href={href} className="way">
                  {it && <span className="way__img"><Image src={imgSrc(it.cv)} alt="" fill sizes="(max-width: 767px) 46vw, 24vw" quality={70} /></span>}
                  <span className="way__body"><span className="way__t display"><T ru={tr} en={te} /></span><span className="way__d"><T ru={dr} en={de} /></span></span>
                </Link>
              </li>
            );
          })}
        </ul>
        <p className="ways__more"><Link className="alink" href="/destinations"><T ru="Смотреть все туры" en="See all tours" /> <span className="alink__arrow" aria-hidden="true">→</span></Link></p>
      </section>

      <section className="portal" data-chapter="Месяцы" aria-labelledby="portal-title">
        <div className="portal__stage">
          <p className="portal__hint eyebrow" aria-hidden="true"><T ru="Откройте дверь" en="Open the door" /></p>
          <div className="portal__img"><Image src={imgSrc(portal.id)} alt="" fill sizes="100vw" quality={72} /></div>
          <div className="portal__text">
            <p className="eyebrow"><T ru="Фирменная коллекция Monks & Monkeys" en="The Monks & Monkeys signature collection" /></p>
            <h2 id="portal-title" className="display"><T ru="12 месяцев. 12 путешествий. 12 граней Индии." en="12 months. 12 journeys. 12 faces of India." /></h2>
            <p className="portal__lede"><T ru="Индия настолько многогранна, что одной поездки всегда мало. Мы создали 12 авторских групповых путешествий — по одному на каждый месяц года. Каждый маршрут продуман так, чтобы познакомить вас с регионом в то время, когда он особенно прекрасен." en="India is so many-sided that one trip is never enough. We made 12 group journeys of our own, one for every month. Each route is planned to show you a region at the time it is at its best." /></p>
          </div>
        </div>
      </section>

      <section className="hs-wrap" aria-label="Маршруты по месяцам">
      <div className="hs" id="god" data-colors={cols}>
        <div className="hs__head">
          <p className="eyebrow"><T ru="Выберите месяц" en="Choose a month" /></p>
          <p className="hs__count" aria-hidden="true">01 / {months.length}</p>
          <div className="hs__bar" aria-hidden="true"><i /></div>
        </div>
        <ul className="hs__track">
          {months.map((it) => (
            <li key={it.s} className="mcard">
              <Link href={`/destinations/${it.s}`}>
                <span className="mcard__m display"><T ru={MONTHS[it.m[0] - 1]} en={MONTHS_EN[it.m[0] - 1]} /></span>
                <div className="mcard__img"><Image src={imgSrc(it.cv)} alt="" width={it.cw} height={it.ch} sizes="(max-width: 767px) 80vw, 30vw" quality={70} /></div>
                <span className="mcard__r display">{it.t.split(':')[0]}</span>
                <span className="mcard__meta">{it.d} <T ru="дн." en="days" />{it.p ? ` · ${fmtPrice(it.p.c, it.p.v)}` : ''}</span>
              </Link>
            </li>
          ))}
          <li className="mcard mcard--end"><Link href="/destinations?c=12x" className="display"><T ru="Все маршруты" en="All routes" /> <span aria-hidden="true">→</span></Link></li>
        </ul>
      </div>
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

      <section className="section wrap" data-chapter="Старт" aria-labelledby="feat-title">
        <div className="featured__head">
          <h2 id="feat-title" className="display h-xl" data-words><T ru="С чего начать" en="Where to start" /></h2>
          <Link className="alink" href="/destinations"><T ru="Все" en="All" /> {total} <T ru="программ" en="programmes" /> <span className="alink__arrow" aria-hidden="true">→</span></Link>
        </div>
        <div className="tickets">{featured.map((it, i) => <div key={it.s} data-reveal><Tilt max={6}><Ticket it={it} priority={i === 0} /></Tilt></div>)}</div>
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

      <section className="section wrap" data-chapter="Забота" aria-labelledby="why-title">
        <h2 id="why-title" className="display h-xl" data-words><T ru="Почему выбирают Monks & Monkeys Travels?" en="Why choose Monks & Monkeys Travels?" /></h2>
        <p className="muted why__lede"><T ru="За каждым нашим маршрутом — личный опыт, профессиональные знания и искреннее желание показать вам Индию во всём её многообразии." en="Behind every route of ours are personal experience, professional knowledge and a sincere wish to show you India in all its variety." /></p>
        <ul className="why__list" data-stagger>{WHY.map(([t, d, te, de]) => <li key={t}><h3 className="display h-m"><T ru={t} en={te} /></h3><p className="muted"><T ru={d} en={de} /></p></li>)}</ul>
      </section>

      <section className="section wrap" data-chapter="Путь" aria-labelledby="steps-title">
        <h2 id="steps-title" className="display h-xl" data-words><T ru="От заявки до первого чая в Дели" en="From request to the first chai in Delhi" /></h2>
        <ol className="steps" data-stagger>
          {STEPS.map(([t, d, te, de], i) => <li key={t}><span className="deva" aria-hidden="true">{['१', '२', '३', '४'][i]}</span><h3 className="display h-m"><T ru={t} en={te} /></h3><p><T ru={d} en={de} /></p></li>)}
        </ol>
        <p style={{ marginTop: '1.6rem' }}><Link className="alink" href="/blog/viza-v-indiyu-dlya-rossiyan"><T ru="Подробно про визу" en="More about the visa" /> <span className="alink__arrow" aria-hidden="true">→</span></Link></p>
      </section>

      <section className="section wrap" data-chapter="Статьи" aria-labelledby="posts-title">
        <div className="featured__head">
          <h2 id="posts-title" className="display h-xl" data-words><T ru="Что нужно знать до поездки" en="Before you go" /></h2>
          <Link className="alink" href="/blog"><T ru="Все статьи" en="All articles" /> <span className="alink__arrow" aria-hidden="true">→</span></Link>
        </div>
        <div className="posts__grid">
          {posts.map((a) => (
            <Link key={a.slug} href={`/blog/${a.slug}`} className="post" data-reveal>
              <Bloom id={a.cover} w={1400} h={900} c="#e9d9c3" alt="" sizes="(max-width: 767px) 92vw, 30vw" className="post__img" />
              <p className="post__tag">{a.tag} · {a.read} мин</p>
              <h3 className="display post__title">{a.title}</h3>
              <p className="muted">{a.lede}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="section wrap g12 request" data-chapter="Заявка" id="zayavka" aria-labelledby="req-title">
        <div className="request__head">
          <h2 id="req-title" className="display h-xl" data-words><T ru="Подберём месяц и маршрут" en="Let us pick your month and route" /></h2>
          <p className="muted"><T ru="Напишите, когда можете поехать и что хотите увидеть. Пришлём программу, отели и цену на ваши даты." en="Tell us when you can travel and what you want to see. We will send a programme, hotels and a price for your dates." /></p>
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
