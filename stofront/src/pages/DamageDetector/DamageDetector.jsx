import { useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Upload, X, Scan, AlertTriangle, CheckCircle, Loader } from 'lucide-react'
import Navbar from '../../components/layout/Navbar'
import Footer from '../../components/layout/Footer'
import './DamageDetector.css'

const API_URL = import.meta.env.VITE_DETECTOR_API_URL || 'http://localhost:8000'

const DAMAGE_INFO = {
  dent: {
    label: 'Вм\'ятина',
    description: 'Механічна деформація кузову.',
    priceMin: 800,
    priceMax: 4500,
    unit: 'грн',
  },
  scratch: {
    label: 'Подряпина',
    description: 'Пошкодження лакофарбового покриття.',
    priceMin: 400,
    priceMax: 2500,
    unit: 'грн',
  },
  crack: {
    label: 'Тріщина',
    description: 'Глибока тріщина кузовної панелі або бамперу, потребує зварювання або заміни.',
    priceMin: 1500,
    priceMax: 8000,
    unit: 'грн',
  },
  'glass shatter': {
    label: 'Розбите скло',
    description: 'Пошкоджено скло.',
    priceMin: 2000,
    priceMax: 12000,
    unit: 'грн',
  },
  'lamp broken': {
    label: 'Розбита фара',
    description: 'Пошкоджена передня або задня оптика.',
    priceMin: 1200,
    priceMax: 7000,
    unit: 'грн',
  },
  'tire flat': {
    label: 'Спущена/пошкоджена шина',
    description: 'Прокол, розрив або зносення шини.',
    priceMin: 300,
    priceMax: 3500,
    unit: 'грн',
  },
}

function ConfidenceBar({ value }) {
  const pct = Math.round(value * 100)
  return (
    <div className="dd-confidence">
      <div className="dd-confidence__track">
        <motion.div
          className="dd-confidence__fill"
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
        />
      </div>
      <span className="dd-confidence__label">{pct}%</span>
    </div>
  )
}

function ResultCard({ result }) {
  const info = DAMAGE_INFO[result.damage_type] || {
    label: result.damage_type,
    description: '',
    priceMin: 0,
    priceMax: 0,
    unit: 'грн',
  }

  return (
    <motion.div
      className="dd-result"
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="dd-result__header">
        <CheckCircle className="dd-result__icon-ok" />
        <h2 className="dd-result__title">Результат діагностики</h2>
      </div>

      <div className="dd-result__damage">
        <p className="dd-result__type">{info.label}</p>
        <p className="dd-result__desc">{info.description}</p>
      </div>

      <div className="dd-result__section">
        <p className="dd-result__section-title">Впевненість моделі</p>
        <ConfidenceBar value={result.confidence} />
      </div>

      {result.top3 && result.top3.length > 1 && (
        <div className="dd-result__section">
          <p className="dd-result__section-title">Інші варіанти</p>
          <div className="dd-result__alternatives">
            {result.top3.slice(1).map((alt) => {
              const altInfo = DAMAGE_INFO[alt.label] || { label: alt.label }
              return (
                <div key={alt.label} className="dd-result__alt">
                  <span className="dd-result__alt-label">{altInfo.label || alt.label}</span>
                  <ConfidenceBar value={alt.confidence} />
                </div>
              )
            })}
          </div>
        </div>
      )}

      <div className="dd-result__price">
        <p className="dd-result__price-title">Орієнтовна вартість ремонту</p>
        <p className="dd-result__price-range">
          {info.priceMin.toLocaleString('uk-UA')} – {info.priceMax.toLocaleString('uk-UA')}{' '}
          <span className="dd-result__price-currency">{info.unit}</span>
        </p>
        <p className="dd-result__price-note">
          * Остаточна ціна залежить від марки авто, ступеня пошкодження та вартості запчастин.
          Запишіться на безкоштовну діагностику для точного кошторису.
        </p>
      </div>
    </motion.div>
  )
}

export default function DamageDetectorPage() {
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [dragging, setDragging] = useState(false)
  const inputRef = useRef(null)

  function handleFile(f) {
    if (!f || !f.type.startsWith('image/')) {
      setError('Будь ласка, завантажте зображення (JPG, PNG, WEBP).')
      return
    }
    setFile(f)
    setPreview(URL.createObjectURL(f))
    setResult(null)
    setError('')
  }

  function handleDrop(e) {
    e.preventDefault()
    setDragging(false)
    handleFile(e.dataTransfer.files[0])
  }

  async function handleAnalyze() {
    if (!file) return
    setLoading(true)
    setError('')
    setResult(null)

    const formData = new FormData()
    formData.append('file', file)

    try {
      const res = await fetch(`${API_URL}/predict`, { method: 'POST', body: formData })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.detail || `Помилка сервера: ${res.status}`)
      }
      const data = await res.json()
      setResult(data)
    } catch (err) {
      setError(err.message || 'Не вдалося зв\'язатися з сервером. Перевірте підключення.')
    } finally {
      setLoading(false)
    }
  }

  function handleClear() {
    setFile(null)
    setPreview(null)
    setResult(null)
    setError('')
    if (inputRef.current) inputRef.current.value = ''
  }

  return (
    <div className="dd-page">
      <Navbar />
      <main className="dd-main">
        <header className="dd-header">
          <span className="dd-header__badge">Діагностика</span>
          <h1 className="dd-header__title">Визначення пошкодження авто</h1>
          <p className="dd-header__lead">
            Завантажте фото пошкодження для визначення типу та надання орієнтовної вартості ремонту.
          </p>
        </header>

        <div className="dd-layout">
          {/* Upload zone */}
          <div className="dd-upload-col">
            <div
              className={`dd-dropzone${dragging ? ' dd-dropzone--active' : ''}${preview ? ' dd-dropzone--has-image' : ''}`}
              onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
              onClick={() => !preview && inputRef.current?.click()}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && !preview && inputRef.current?.click()}
              aria-label="Зона завантаження фото"
            >
              <input
                ref={inputRef}
                type="file"
                accept="image/*"
                className="dd-dropzone__input"
                onChange={(e) => handleFile(e.target.files[0])}
              />

              <AnimatePresence mode="wait">
                {preview ? (
                  <motion.div
                    key="preview"
                    className="dd-preview"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    <img src={preview} alt="Попередній перегляд" className="dd-preview__img" />
                    <button
                      type="button"
                      className="dd-preview__remove"
                      onClick={(e) => { e.stopPropagation(); handleClear() }}
                      aria-label="Видалити фото"
                    >
                      <X className="h-4 w-4" />
                    </button>
                    <div className="dd-preview__name">{file?.name}</div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="placeholder"
                    className="dd-dropzone__placeholder"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    <Upload className="dd-dropzone__icon" />
                    <p className="dd-dropzone__text">
                      Перетягніть фото сюди або <span className="dd-dropzone__link">оберіть файл</span>
                    </p>
                    <p className="dd-dropzone__hint">JPG, PNG, WEBP · до 10 МБ</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {error && (
              <div className="dd-error">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="button"
              className="dd-btn"
              disabled={!file || loading}
              onClick={handleAnalyze}
            >
              {loading ? (
                <>
                  <Loader className="h-4 w-4 animate-spin" />
                  Аналізую...
                </>
              ) : (
                <>
                  <Scan className="h-4 w-4" />
                  Визначити пошкодження
                </>
              )}
            </button>

            <div className="dd-tips">
              <p className="dd-tips__title">Поради для кращого результату</p>
              <ul className="dd-tips__list">
                <li>Фотографуйте при денному освітленні</li>
                <li>Наблизьтесь до пошкодження (не далі 1 м)</li>
                <li>Уникайте відблисків і тіней</li>
                <li>Одне фото — одна зона пошкодження</li>
              </ul>
            </div>
          </div>

          {/* Result */}
          <div className="dd-result-col">
            <AnimatePresence>
              {result && <ResultCard result={result} />}
            </AnimatePresence>

            {!result && !loading && (
              <div className="dd-placeholder-result">
                <Scan className="dd-placeholder-result__icon" />
                <p>Результат з'явиться тут після аналізу фото</p>
              </div>
            )}

            {loading && (
              <div className="dd-placeholder-result">
                <Loader className="dd-placeholder-result__icon animate-spin" />
                <p>Модель аналізує зображення...</p>
              </div>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}
