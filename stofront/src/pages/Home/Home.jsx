import { Link } from 'react-router-dom'
import Navbar from '../../components/layout/Navbar'
import Footer from '../../components/layout/Footer'
import { serviceAdvantages } from '../../data/advantages'
import { howWeWorkSteps } from '../../data/homeTimeline'
import './Home.css'

const reviews = [
  ['Андрій', 'BMW X5', 'Швидка діагностика і дуже чітка комунікація.'],
  ['Ірина', 'Toyota Corolla', 'Дуже зручно відстежувати ремонт онлайн.'],
  ['Максим', 'Audi A6', 'Відмінна якість робіт і чесні ціни.'],
  ['Олена', 'Skoda Octavia', 'Авто видали раніше запланованого терміну.'],
]

function HomeTimeline({ title, steps }) {
  return (
    <section className="home-timeline">
      <h2 className="home-timeline__heading">{title}</h2>
      <div className="home-timeline__track" role="list">
        {steps.map((step, index) => (
          <div key={step.title} className="home-timeline__step" role="listitem">
            <div className="home-timeline__node-wrap">
              <span className="home-timeline__circle" aria-hidden="true">
                {index + 1}
              </span>
            </div>
            <h3 className="home-timeline__title">{step.title}</h3>
            <p className="home-timeline__text">{step.text}</p>
          </div>
        ))}
      </div>
    </section>
  )
}

function HomeAdvantages() {
  return (
    <section className="home-advantages" aria-labelledby="advantages-heading">
      <div className="home-advantages__head">
        <h2 id="advantages-heading" className="home-advantages__title">
          Переваги сервісу
        </h2>
        <span className="home-advantages__meta">04 причини</span>
      </div>
      <div className="home-advantages__list">
        {serviceAdvantages.map((adv, i) => (
          <div key={adv.title} className="home-advantage">
            <div className="home-advantage__left">
              <span className="home-advantage__num">{String(i + 1).padStart(2, '0')}</span>
              <span className="home-advantage__name">{adv.title}</span>
            </div>
            <div className="home-advantage__right">
              <p className="home-advantage__desc">{adv.desc}</p>
              <span className="home-advantage__tag">{adv.tag}</span>
              <span className="home-advantage__bg-num" aria-hidden="true">
                {String(i + 1).padStart(2, '0')}
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

function HomePage() {
  return (
    <div className="home">
      <Navbar />
      <section className="home-hero">
        <div className="home-hero__bg" aria-hidden="true" />
        <div className="home-hero__overlay" aria-hidden="true" />
        <div className="home-hero__inner">
          <div className="home-hero__content">
            <h1 className="home-hero__title">РЕМОНТТЕХСЕРВІС</h1>
            <p className="home-hero__subtitle">
              Професійне СТО з прозорим сервісом, онлайн-відстеженням ремонту та сертифікованими майстрами.
            </p>
            <div className="home-hero__actions">
              <Link className="home-hero__btn home-hero__btn--primary" to="/tracker">
                Відстежити авто
              </Link>
              <Link className="home-hero__btn home-hero__btn--secondary" to="/contacts">
                Записатися на сервіс
              </Link>
            </div>
          </div>
        </div>
      </section>

      <HomeAdvantages />
      <HomeTimeline title="Як ми працюємо?" steps={howWeWorkSteps} />

      <section className="home-section">
        <h2 className="home-section__title">Відгуки клієнтів</h2>
        <div className="home-reviews__grid" style={{ marginTop: '1.5rem' }}>
          {reviews.map(([name, car, text]) => (
            <div key={name} className="home-review">
              <div className="home-review__stars" aria-hidden>
                ★★★★★
              </div>
              <p className="home-review__text">{text}</p>
              <p className="home-review__name">{name}</p>
              <p className="home-review__car">{car}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="home-cta">
        <h2 className="home-cta__title">Готові записати авто на сервіс?</h2>
        <p className="home-cta__text">Перегляньте перелік послуг або забронюйте візит онлайн — ми підкажемо оптимальний час.</p>
        <div className="home-cta__actions">
          <Link className="home-cta__btn home-cta__btn--primary" to="/services">
            Переглянути послуги
          </Link>
          <Link className="home-cta__btn home-cta__btn--ghost" to="/contacts">
            Записатися на сервіс
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  )
}

export default HomePage
