import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../../components/layout/Navbar'
import Footer from '../../components/layout/Footer'
import { useSearchHistory } from '../../hooks/useSearchHistory'

function TrackerPage() {
  const { history, addSearch } = useSearchHistory()
  const [value, setValue] = useState('')
  const navigate = useNavigate()

  const onSubmit = (event) => {
    event.preventDefault()
    const normalized = value.trim().toUpperCase()
    if (!normalized) return
    addSearch(normalized)
    navigate(`/track/${normalized}`)
  }

  return (
    <div>
      <Navbar />
      <main className="mx-auto w-full max-w-4xl px-4 py-12">
        <div className="glass rounded-3xl p-8">
          <h1 className="text-3xl font-bold text-slate-900">Перевірте статус вашого авто</h1>
          <p className="mt-2 text-sm text-slate-600">Введіть VIN або номер замовлення з чеку.</p>
          <form onSubmit={onSubmit} className="mt-6 flex flex-col gap-3 md:flex-row">
            <input value={value} onChange={(e) => setValue(e.target.value)} placeholder="Введіть VIN або номер замовлення" className="ui-input" />
            <button className="ui-btn ui-btn--accent">Знайти</button>
          </form>
          {!!history.length && (
            <div className="mt-4 flex flex-wrap gap-2">
              {history.map((item) => (
                <button type="button" onClick={() => navigate(`/track/${item}`)} key={item} className="ui-btn ui-btn--chip">{item}</button>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  )
}

export default TrackerPage
