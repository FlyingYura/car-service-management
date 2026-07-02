import { Link } from 'react-router-dom'

function NotFoundPage() {
  return (
    <div className="grid min-h-screen place-items-center bg-transparent p-4 text-slate-900">
      <div className="glass max-w-md rounded-2xl p-8 text-center">
        <p className="text-sm text-slate-500">404</p>
        <h1 className="mt-2 text-3xl font-bold text-slate-900">Сторінку не знайдено</h1>
        <Link to="/" className="ui-btn ui-btn--accent mt-6 inline-flex">
          На головну
        </Link>
      </div>
    </div>
  )
}

export default NotFoundPage
