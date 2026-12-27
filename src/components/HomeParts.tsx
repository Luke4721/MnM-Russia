import Link from 'next/link';
import { Bloom } from '@/components/Bloom';
import { EnquiryButton } from '@/components/Enquiry';
import { T } from '@/components/Lang';
import { articles } from '@/lib/blog';

const STEPS = [
  ['Заявка', 'Выберите понравившийся тур или расскажите нам о своих пожеланиях, предполагаемых датах поездки и количестве путешественников.', 'Request', 'Choose a tour you like, or tell us your wishes, expected dates and how many people are travelling.'],
  ['Подбор программы', 'Мы предложим подходящий маршрут, варианты размещения и рассчитаем стоимость путешествия с учётом ваших пожеланий.', 'Choosing the programme', 'We suggest a suitable route and accommodation and calculate the price with your wishes in mind.'],
  ['Бронирование и оплата', 'После согласования программы мы сообщим условия бронирования и оплаты, подтвердим услуги и предоставим необходимые документы.', 'Booking and payment', 'Once the programme is agreed we explain the booking and payment terms, confirm the services and send the documents.'],
  ['Подготовка к поездке', 'Проконсультируем по вопросам оформления визы, выбора авиабилетов и подготовки к путешествию. Вы получите памятку туриста и контактную информацию принимающей стороны.', 'Getting ready', 'We advise on the visa, flights and preparation. You receive a traveller’s guide and the contact details of the host team.'],
  ['Встреча и сопровождение', 'Вас встретит наш представитель. На протяжении всего путешествия наша команда будет на связи с вами 24 часа в сутки.', 'Meeting and support', 'Our representative meets you. Throughout the journey our team is in touch with you 24 hours a day.'],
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

export function Founders() {
  return (
    <section className="section wrap founders" data-chapter="Основатели" aria-labelledby="fnd-title">
      <p className="eyebrow"><T ru="Основатели Monks & Monkeys" en="The founders of Monks & Monkeys" /></p>
      <h2 id="fnd-title" className="display h-xl" data-words><T ru="От медицины к путешествиям" en="From medicine to travel" /></h2>
      <div className="founders__grid">
        <div className="founders__text">
          <p className="display founders__lead"><T ru="Два врача, одна страсть — путешествия." en="Two doctors, one passion: travel." /></p>
          <p><T ru="Доктор Шарад Джиндал и доктор Санджив Верма начинали свой путь в туризме с работы гидами и сопровождающими туристических групп. Именно этот опыт позволил им изнутри понять потребности путешественников и тонкости организации туров." en="Dr Sharad Jindal and Dr Sanjeev Verma began in tourism as guides and tour escorts. That experience let them understand a traveller’s needs, and the fine points of running a tour, from the inside." /></p>
          <p><T ru="В 2008 году они основали Monks & Monkeys Travels. Сегодня, спустя годы, оба основателя продолжают лично участвовать в разработке маршрутов и организации путешествий, сохраняя индивидуальный подход к каждому гостю." en="In 2008 they founded Monks & Monkeys Travels. Today both founders still take part in designing the routes and organising the trips, keeping an individual approach to every guest." /></p>
        </div>
        <ul className="founders__who">
          <li><b className="display"><T ru="Доктор Шарад Джиндал" en="Dr Sharad Jindal" /></b><span><T ru="Сооснователь и директор" en="Co-founder and director" /></span></li>
          <li><b className="display"><T ru="Доктор Санджив Верма" en="Dr Sanjeev Verma" /></b><span><T ru="Сооснователь и управляющий директор" en="Co-founder and managing director" /></span></li>
          <li className="founders__q"><q><T ru="Моя задача — показать вам как можно больше Индии, с уважением к вашему времени, интересам и бюджету" en="My task is to show you as much of India as possible, with respect for your time, your interests and your budget" /></q></li>
        </ul>
      </div>
    </section>
  );
}

export function Why() {
  return (
    <section className="section wrap" data-chapter="Причины" aria-labelledby="why-title">
      <h2 id="why-title" className="display h-xl" data-words><T ru="Почему выбирают Monks & Monkeys Travels?" en="Why choose Monks & Monkeys Travels?" /></h2>
      <p className="muted why__lede"><T ru="За каждым нашим маршрутом — личный опыт, профессиональные знания и искреннее желание показать вам Индию во всём её многообразии." en="Behind every route of ours are personal experience, professional knowledge and a sincere wish to show you India in all its variety." /></p>
      <ul className="why__list" data-stagger>{WHY.map(([t, d, te, de]) => <li key={t}><h3 className="display h-m"><T ru={t} en={te} /></h3><p className="muted"><T ru={d} en={de} /></p></li>)}</ul>
    </section>

  );
}

export function Steps() {
  return (
    <section className="section wrap" data-chapter="Путь" aria-labelledby="steps-title">
      <h2 id="steps-title" className="display h-xl" data-words><T ru="От заявки до первого чая в Индии" en="From request to the first chai in India" /></h2>
      <ol className="steps" data-stagger>
        {STEPS.map(([t, d, te, de], i) => <li key={t}><span className="deva" aria-hidden="true">{['१', '२', '३', '४', '५'][i]}</span><h3 className="display h-m"><T ru={t} en={te} /></h3><p><T ru={d} en={de} /></p></li>)}
      </ol>
      <p style={{ marginTop: '1.6rem' }}><Link className="alink" href="/blog/viza-v-indiyu-dlya-rossiyan"><T ru="Подробно про визу" en="More about the visa" /> <span className="alink__arrow" aria-hidden="true">→</span></Link> &nbsp; <EnquiryButton className="alink"><T ru="Оставить заявку" en="Send an enquiry" /> <span className="alink__arrow" aria-hidden="true">→</span></EnquiryButton></p>
    </section>

  );
}

export function Posts() {
  const posts = articles().slice(0, 3);
  return (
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

  );
}
