import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { loginWithEmail, loginWithGoogle } from '../../firebase/auth'

function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  const redirectPath = location.state?.from || '/profile'

  const handleEmailLogin = async (event) => {
    event.preventDefault()
    setLoading(true)
    setError('')
    try {
      await loginWithEmail(email, password)
      navigate(redirectPath)
    } catch {
      setError('Не вдалося виконати вхід. Перевірте email і пароль.')
    } finally {
      setLoading(false)
    }
  }

  const handleGoogleLogin = async () => {
    setLoading(true)
    setError('')
    try {
      await loginWithGoogle()
      navigate(redirectPath)
    } catch {
      setError('Не вдалося увійти через Google.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="grid min-h-screen place-items-center bg-transparent px-4">
      <form onSubmit={handleEmailLogin} className="glass w-full max-w-md rounded-2xl p-8">
        <div className="mb-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-slate-900">Вхід</h1>
          <Link to="/" className="text-sm text-slate-600 hover:text-slate-900">На головну</Link>
        </div>
        <p className="mt-2 text-sm text-slate-600">Увійдіть, щоб відстежувати ремонт і керувати профілем.</p>
        <div className="mt-5 space-y-3">
          <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder="Email" className="ui-input" />
          <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" placeholder="Пароль" className="ui-input" />
          {error ? <p className="text-sm text-red-500">{error}</p> : null}
          <button disabled={loading} className="ui-btn ui-btn--accent ui-btn--full disabled:opacity-60">
            {loading ? 'Зачекайте...' : 'Увійти'}
          </button>
          <button type="button" onClick={handleGoogleLogin} disabled={loading} className="ui-btn ui-btn--secondary ui-btn--full disabled:opacity-60">
            Увійти через Google
          </button>
          <p className="text-center text-sm text-slate-600">
            Немає акаунта? <Link to="/register" className="font-semibold text-orange-600">Зареєструватися</Link>
          </p>
        </div>
      </form>
    </div>
  )
}

export default LoginPage
