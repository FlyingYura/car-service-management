import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { loginWithGoogle, registerWithEmail } from '../../firebase/auth'

function RegisterPage() {
  const [displayName, setDisplayName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleRegister = async (event) => {
    event.preventDefault()
    setLoading(true)
    setError('')
    try {
      await registerWithEmail({ email, password, displayName })
      navigate('/profile')
    } catch {
      setError('Не вдалося зареєструвати акаунт.')
    } finally {
      setLoading(false)
    }
  }

  const handleGoogleRegister = async () => {
    setLoading(true)
    setError('')
    try {
      await loginWithGoogle()
      navigate('/profile')
    } catch {
      setError('Не вдалося зареєструватися через Google.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="grid min-h-screen place-items-center bg-transparent px-4">
      <form onSubmit={handleRegister} className="glass w-full max-w-md rounded-2xl p-8">
        <div className="mb-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-slate-900">Реєстрація</h1>
          <Link to="/" className="text-sm text-slate-600 hover:text-slate-900">На головну</Link>
        </div>
        <p className="mt-2 text-sm text-slate-600">Створіть акаунт для доступу до трекінгу авто.</p>
        <div className="mt-5 space-y-3">
          <input value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="Ім'я" className="ui-input" />
          <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder="Email" className="ui-input" />
          <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" placeholder="Пароль" className="ui-input" />
          {error ? <p className="text-sm text-red-500">{error}</p> : null}
          <button disabled={loading} className="ui-btn ui-btn--accent ui-btn--full disabled:opacity-60">
            {loading ? 'Зачекайте...' : 'Зареєструватися'}
          </button>
          <button type="button" onClick={handleGoogleRegister} disabled={loading} className="ui-btn ui-btn--secondary ui-btn--full disabled:opacity-60">
            Реєстрація через Google
          </button>
          <p className="text-center text-sm text-slate-600">
            Вже є акаунт? <Link to="/login" className="font-semibold text-orange-600">Увійти</Link>
          </p>
        </div>
      </form>
    </div>
  )
}

export default RegisterPage
