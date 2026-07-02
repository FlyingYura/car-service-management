import { useMemo } from 'react'
import { Car, Copy, Printer } from 'lucide-react'
import { motion } from 'framer-motion'
import { useParams } from 'react-router-dom'
import Navbar from '../../components/layout/Navbar'
import Footer from '../../components/layout/Footer'
import { useOrder } from '../../hooks/useOrder'
import { formatCost } from '../../utils/formatCost'
import { formatDate } from '../../utils/formatDate'
import './Tracking.css'

const MotionButton = motion.button

function maskVin(vin) {
  if (!vin || vin.length < 8) return vin
  return `${vin.slice(0, 3)}****${vin.slice(-4)}`
}

const statusLabelMap = {
  received: 'ПРИЙНЯТО',
  diagnostics: 'ДІАГНОСТИКА',
  'parts-ordered': 'ЗАПЧАСТИНИ',
  'in-repair': 'В РЕМОНТІ',
  'quality-check': 'КОНТРОЛЬ ЯКОСТІ',
  ready: 'ГОТОВО',
  completed: 'ЗАВЕРШЕНО',
}

const costTypeMap = {
  part: 'запчастина',
  labor: 'праця',
}

const btnMotion = {
  whileHover: { scale: 1.03 },
  whileTap: { scale: 0.97 },
  transition: { type: 'spring', stiffness: 400, damping: 22 },
}

function TrackingReceipt({ order, total }) {
  const printedAt = new Date().toLocaleString('uk-UA')
  const status = statusLabelMap[order.status] || order.status

  return (
    <div className="tracking-receipt-print">
      <header className="tracking-receipt-print__brand">
        <p className="tracking-receipt-print__logo">РЕМОНТТЕХСЕРВІС</p>
        <p className="tracking-receipt-print__doc">Розрахунковий документ (чек)</p>
      </header>
      <p className="tracking-receipt-print__meta">
        Замовлення № <strong>{order.orderId}</strong>
      </p>
      <p className="tracking-receipt-print__meta">Друк: {printedAt}</p>
      <p className="tracking-receipt-print__meta">Статус: {status}</p>
      <hr className="tracking-receipt-print__rule" />
      <p className="tracking-receipt-print__line">
        <span>Авто</span>
        <span>
          {order.car.make} {order.car.model} {order.car.year}
        </span>
      </p>
      <p className="tracking-receipt-print__line">
        <span>Держномер</span>
        <span>{order.licensePlate}</span>
      </p>
      <p className="tracking-receipt-print__line">
        <span>VIN</span>
        <span>{maskVin(order.vin)}</span>
      </p>
      <p className="tracking-receipt-print__line">
        <span>Клієнт</span>
        <span>{order.client?.name}</span>
      </p>
      {order.client?.phone ? (
        <p className="tracking-receipt-print__line">
          <span>Телефон</span>
          <span>{order.client.phone}</span>
        </p>
      ) : null}
      <p className="tracking-receipt-print__line">
        <span>Орієнтовне завершення</span>
        <span>{formatDate(order.estimatedDate)}</span>
      </p>
      <hr className="tracking-receipt-print__rule" />
      <p className="tracking-receipt-print__section-title">Нарахування</p>
      <table className="tracking-receipt-print__table">
        <thead>
          <tr>
            <th>Найменування</th>
            <th>Тип</th>
            <th>Сума</th>
          </tr>
        </thead>
        <tbody>
          {(order.costs || []).length ? (
            (order.costs || []).map((item) => (
              <tr key={item.item}>
                <td>{item.item}</td>
                <td>{costTypeMap[item.type] || item.type}</td>
                <td>{formatCost(item.price)}</td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={3} className="tracking-receipt-print__empty">
                Позиції розрахунку вартості ще не додані
              </td>
            </tr>
          )}
        </tbody>
      </table>
      <p className="tracking-receipt-print__total">
        <span>До сплати</span>
        <span>{formatCost(total)}</span>
      </p>
      <hr className="tracking-receipt-print__rule" />
      <p className="tracking-receipt-print__note">
        Зберігайте цей документ для звірки та гарантійного обслуговування. Уточнення щодо робіт — у майстра або адміністратора
        сервісу.
      </p>
    </div>
  )
}

function TrackingPage() {
  const { orderId = '' } = useParams()
  const { order, isLoading, error } = useOrder(orderId.toUpperCase(), null)

  const total = useMemo(() => (order?.costs || []).reduce((sum, item) => sum + Number(item.price || 0), 0), [order])

  return (
    <div className="min-h-screen bg-transparent text-slate-900">
      <div className="no-print">
        <Navbar />
      </div>
      <main className="mx-auto w-full max-w-6xl px-4 py-10">
        {isLoading ? (
          <div className="no-print glass rounded-2xl p-8">Завантаження замовлення...</div>
        ) : !order ? (
          <div className="no-print glass rounded-2xl p-8">
            <p className="text-lg font-semibold text-slate-900">Замовлення не знайдено</p>
            <p className="mt-2 text-sm text-slate-600">Перевірте VIN або номер замовлення.</p>
          </div>
        ) : (
          <>
            {error ? <p className="no-print mb-4 text-sm text-orange-600">{error}</p> : null}
            <div className="tracking-print-root">
              <section className="glass rounded-2xl p-6">
                <div className="flex flex-wrap items-start justify-between gap-5">
                  <div className="min-w-0 flex-1">
                    <p className="inline-flex items-center gap-2 text-sm text-slate-600">
                      <Car className="h-4 w-4 shrink-0 text-orange-500" /> Замовлення #{order.orderId}
                    </p>
                    <h1 className="mt-2 text-3xl font-bold text-slate-900">
                      {order.car.make} {order.car.model} {order.car.year}
                    </h1>
                    <p className="mt-2 text-slate-600">
                      Номер:{' '}
                      <span className="rounded-md bg-slate-100 px-3 py-1 text-sm">{order.licensePlate}</span>
                    </p>
                    <p className="mt-2 text-slate-600">VIN: {maskVin(order.vin)}</p>
                    <p className="text-slate-600">Клієнт: {order.client.name}</p>
                    <p className="text-slate-600">Майстер: {order.master.name}</p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-2 text-right">
                    <span className="inline-block w-fit rounded-md bg-orange-100 px-4 py-2 text-sm font-semibold text-orange-700">
                      {statusLabelMap[order.status] || order.status}
                    </span>
                    <p className="text-sm text-slate-600">Орієнтовне завершення: {formatDate(order.estimatedDate)}</p>
                  </div>
                </div>
              </section>

              <section className="mt-6 grid gap-6 lg:grid-cols-[2fr,1fr] tracking-print-grid">
                <div className="glass rounded-2xl p-6">
                  <h2 className="text-2xl font-bold text-slate-900">Етапи виконання</h2>
                  <div className="mt-5 space-y-4">
                    {(order.stages || []).map((stage) => {
                      const active = stage.id === order.currentStage
                      const completed = stage.id < order.currentStage
                      return (
                        <div key={stage.id} className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                          <p
                            className={`font-semibold ${completed ? 'text-green-500' : active ? 'text-orange-500' : 'text-slate-500'}`}
                          >
                            Етап {stage.id}: {stage.title}
                          </p>
                          <p className="mt-1 text-sm text-slate-600">{stage.description}</p>
                          <p className="mt-2 text-xs text-slate-500">
                            {stage.completedAt ? formatDate(stage.completedAt) : 'У процесі / очікується'}
                          </p>
                        </div>
                      )
                    })}
                  </div>
                </div>
                <div className="space-y-6">
                  <div className="glass rounded-2xl p-6">
                    <h3 className="text-xl font-semibold text-slate-900">Розрахунок вартості</h3>
                    <div className="mt-4 space-y-2 text-sm">
                      {(order.costs || []).map((item) => (
                        <div key={item.item} className="flex justify-between text-slate-600">
                          <span>
                            {item.item} ({costTypeMap[item.type] || item.type})
                          </span>
                          <span>{formatCost(item.price)}</span>
                        </div>
                      ))}
                    </div>
                    <p className="mt-4 border-t border-slate-200 pt-3 text-lg font-bold text-slate-900">
                      Разом: {formatCost(total)}
                    </p>
                  </div>
                  <div className="glass rounded-2xl p-6">
                    <h3 className="text-xl font-semibold text-slate-900">Коментарі майстра</h3>
                    <div className="mt-3 space-y-3">
                      {(order.masterComments || []).map((item, idx) => (
                        <div key={`${item.createdAt}-${idx}`} className="rounded-lg border border-slate-200 p-3 text-sm text-slate-600">
                          <p>{item.text}</p>
                          <p className="mt-1 text-xs text-slate-500">
                            {item.masterName} - {formatDate(item.createdAt)}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </section>
            </div>

            <TrackingReceipt order={order} total={total} />

            <section className="no-print mt-6 flex flex-wrap gap-3">
              <MotionButton
                type="button"
                className="tracking-action-btn inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 font-semibold text-slate-700 shadow-sm hover:border-orange-300 hover:bg-orange-50/80"
                onClick={() => navigator.clipboard.writeText(window.location.href)}
                {...btnMotion}
              >
                <Copy className="h-4 w-4" />
                Скопіювати посилання
              </MotionButton>
              <MotionButton
                type="button"
                className="tracking-action-btn inline-flex items-center gap-2 rounded-lg border border-orange-400 bg-orange-50 px-4 py-2 font-semibold text-orange-800 shadow-sm hover:bg-orange-100"
                onClick={() => window.print()}
                {...btnMotion}
              >
                <Printer className="h-4 w-4" />
                Друк чеку
              </MotionButton>
            </section>
          </>
        )}
      </main>
      <div className="no-print">
        <Footer />
      </div>
    </div>
  )
}

export default TrackingPage
