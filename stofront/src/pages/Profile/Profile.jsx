import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../../components/layout/Navbar'
import Footer from '../../components/layout/Footer'
import { useProfile } from '../../hooks/useProfile'
import './Profile.css'

function ProfilePage() {
  const { profile, isLoading, saveProfile, saveCars } = useProfile()
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [vinInput, setVinInput] = useState('')
  const [message, setMessage] = useState('')
  const navigate = useNavigate()

  const cars = profile?.cars || []

  if (isLoading) {
    return <div className="grid min-h-screen place-items-center text-slate-600">Завантаження профілю...</div>
  }

  const onSaveProfile = async () => {
    await saveProfile({
      displayName: name || profile?.displayName || '',
      phone: phone || profile?.phone || '',
    })
    setMessage('Профіль оновлено.')
  }

  const onAddCar = async () => {
    if (!vinInput.trim()) return
    const vin = vinInput.trim().toUpperCase()
    if (cars.some((c) => c.vin === vin)) {
      setMessage('Цей VIN уже додано.')
      return
    }
    const nextCars = [
      ...cars,
      {
        vin,
        licensePlate: '',
        make: '',
        model: '',
        year: 0,
        isPrimary: cars.length === 0,
      },
    ]
    await saveCars(nextCars)
    setVinInput('')
    setMessage('Авто додано.')
  }

  const onRemoveCar = async (vin) => {
    const filtered = cars.filter((car) => car.vin !== vin)
    await saveCars(filtered)
    setMessage('Авто видалено зі списку.')
  }

  return (
    <div>
      <Navbar />
      <main className="profile-page__main">
        <section className="profile-card">
          <h1 className="profile-card__title">Профіль</h1>
          <p className="profile-card__lead">Керуйте контактами та списком VIN для швидкого переходу до трекінгу.</p>
          <div className="profile-form-row">
            <input
              className="profile-input"
              defaultValue={profile?.displayName || ''}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ім'я"
            />
            <input
              className="profile-input"
              defaultValue={profile?.phone || ''}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Телефон"
            />
            <input className="profile-input" value={profile?.email || ''} disabled placeholder="Email" />
          </div>
          <button type="button" className="profile-btn profile-btn--primary" style={{ marginTop: '0.75rem' }} onClick={onSaveProfile}>
            Зберегти профіль
          </button>
          {message ? <p className="profile-msg">{message}</p> : null}
        </section>

        <section className="profile-card">
          <h2 className="profile-card__title" style={{ fontSize: '1.35rem' }}>
            Мої авто
          </h2>
          <p className="profile-card__lead">Додайте VIN — поруч з’явиться кнопка відстеження саме цього авто.</p>

          <div className="profile-add-row">
            <input
              className="profile-input"
              value={vinInput}
              onChange={(e) => setVinInput(e.target.value)}
              placeholder="Введіть VIN (17 символів)"
              maxLength={17}
            />
            <button type="button" className="profile-btn profile-btn--primary" onClick={onAddCar}>
              Додати авто
            </button>
          </div>

          <div className="car-list">
            {cars.map((car) => (
              <div key={car.vin} className="car-row">
                <span className="car-row__vin">{car.vin}</span>
                <div className="car-row__actions">
                  <button
                    type="button"
                    className="car-row__btn car-row__btn--track"
                    onClick={() => navigate(`/track/${car.vin}`)}
                  >
                    Відстежити
                  </button>
                  <button type="button" className="car-row__btn car-row__btn--danger" onClick={() => onRemoveCar(car.vin)}>
                    Видалити
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}

export default ProfilePage
