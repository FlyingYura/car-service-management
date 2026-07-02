import { Link } from 'react-router-dom'

function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white/70">
      <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-10 md:grid-cols-3">
        <div>
          <p className="text-lg font-semibold text-slate-900">РЕМОНТТЕХСЕРВІС</p>
        </div>
        <div>
          <p className="font-semibold text-slate-900">Швидкі посилання</p>
          <ul className="mt-2 space-y-1 text-sm text-slate-600">
            <li><Link to="/services" className="hover:text-slate-900">Послуги</Link></li>
            <li><Link to="/tracker" className="hover:text-slate-900">Відстежити авто</Link></li>
            <li><Link to="/contacts" className="hover:text-slate-900">Запис на сервіс</Link></li>
          </ul>
        </div>
        <div>
          <p className="font-semibold text-slate-900">Контакти</p>
          <p className="mt-2 text-sm text-slate-600">+(097) 315-17-56 </p>
          <p className="text-sm text-slate-600">Дрогобич, вул. Раневицька</p>
        </div>
      </div>
      <p className="border-t border-slate-200 py-4 text-center text-xs text-slate-500">© {new Date().getFullYear()} РЕМОНТТЕХСЕРВІС.</p>
    </footer>
  )
}

export default Footer
