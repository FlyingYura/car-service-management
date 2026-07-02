import { Link } from 'react-router-dom'
import { Wrench } from 'lucide-react'
import { logoutUser } from '../../firebase/auth'
import { useAuth } from '../../hooks/useAuth'

function Navbar() {
  const { user, isAdmin } = useAuth()

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
      <nav className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-3">
        <Link to="/" className="flex items-center gap-2 text-lg font-bold tracking-tight text-slate-900">
          <Wrench className="h-5 w-5 text-orange-500" />
          РЕМОНТТЕХСЕРВІС
        </Link>
        <div className="flex items-center gap-4 text-sm text-slate-600">
          <Link to="/services" className="hover:text-slate-900">Послуги</Link>
          <Link to="/tracker" className="hover:text-slate-900">Трекер</Link>
          <Link to="/damage-detector" className="hover:text-slate-900">Фото-діагностика</Link>
          <Link to="/contacts" className="hover:text-slate-900">Контакти</Link>
          {user ? (
            <>
              <Link to="/profile" className="hover:text-slate-900">Профіль</Link>
              {isAdmin ? (
                <Link to="/admin" className="rounded-full border border-orange-400 px-3 py-1.5 text-orange-600 hover:bg-orange-50">Адмін</Link>
              ) : null}
              <button onClick={logoutUser} className="rounded-full border border-slate-300 px-3 py-1.5 hover:bg-slate-100">Вийти</button>
            </>
          ) : (
            <>
              <Link to="/login" className="rounded-full border border-slate-300 px-3 py-1.5 hover:bg-slate-100">Логін</Link>
              <Link to="/register" className="rounded-full border border-orange-400 px-3 py-1.5 text-orange-600 hover:bg-orange-50">Реєстрація</Link>
            </>
          )}
        </div>
      </nav>
    </header>
  )
}

export default Navbar
