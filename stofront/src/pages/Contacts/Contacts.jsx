import Navbar from '../../components/layout/Navbar'
import Footer from '../../components/layout/Footer'

const MAP_EMBED_URL =
  'https://www.google.com/maps?q=49.34947222222222,23.54172222222222&z=17&hl=uk&output=embed'

function ContactsPage() {
  return (
    <div>
      <Navbar />
      <main className="mx-auto grid w-full max-w-6xl gap-5 px-4 py-12 md:grid-cols-2">
        <div className="glass rounded-2xl p-6">
          <h1 className="text-3xl font-bold text-slate-900">Контакти</h1>
          <p className="mt-3 text-slate-600">Адреса: Дрогобич, вул. Раневицька</p>
          <p className="text-slate-600">Телефон: +(097) 315-17-56</p>
          <p className="text-slate-600">Графік роботи: 08:00 - 20:00 щодня</p>
          <div className="mt-5 overflow-hidden rounded-xl border border-slate-200 bg-slate-100 shadow-inner">
            <iframe
              title="Розташування РЕМОНТТЕХСЕРВІС на Google Maps"
              src={MAP_EMBED_URL}
              className="h-[min(22rem,50vh)] w-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>
        </div>
        <form className="glass rounded-2xl p-6">
          <h2 className="text-xl font-semibold text-slate-900">Запис на сервіс</h2>
          <div className="mt-4 space-y-3">
            <input placeholder="Ім'я" className="ui-input" />
            <input placeholder="Телефон" className="ui-input" />
            <textarea placeholder="Повідомлення" rows={4} className="ui-input" />
            <button type="button" className="ui-btn ui-btn--brand ui-btn--full">
              Надіслати заявку
            </button>
          </div>
        </form>
      </main>
      <Footer />
    </div>
  )
}

export default ContactsPage
