import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Trash2 } from 'lucide-react'
import {
  addOrderComment,
  calculateTotalCost,
  createOrder,
  deleteOrder,
  listOrders,
  updateOrder,
} from '../../firebase/orders'
import { formatDate } from '../../utils/formatDate'
import { formatCost } from '../../utils/formatCost'
import { formatOrderStatus, ORDER_STATUS_KEYS, ORDER_STATUS_LABELS } from '../../utils/orderStatus'
import {
  formatPhoneUaMask,
  phoneDigitsFromMasked,
  sanitizeVin,
  sanitizeLicensePlate,
  sanitizeYear,
  isValidYearDigits,
  sanitizeMoneyInput,
} from '../../utils/adminInputLimits'
import './Admin.css'

const stageTemplate = [
  { id: 1, title: 'Авто прийнято' },
  { id: 2, title: 'Діагностика завершена' },
  { id: 3, title: 'Запчастини замовлено' },
  { id: 4, title: 'Ремонт у процесі' },
  { id: 5, title: 'Контроль якості' },
  { id: 6, title: 'Готово до видачі' },
]

function AdminPage() {
  const [orders, setOrders] = useState([])
  const [selectedOrderId, setSelectedOrderId] = useState('')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [newComment, setNewComment] = useState('')
  const [newCost, setNewCost] = useState({ item: '', type: 'part', price: '' })
  const [form, setForm] = useState({
    clientName: '',
    phone: '',
    make: '',
    model: '',
    year: '',
    vin: '',
    licensePlate: '',
    issueDescription: '',
    masterName: '',
    estimatedDate: '',
  })
  const [deleteTarget, setDeleteTarget] = useState(null)

  const refreshOrders = useCallback(async () => {
    try {
      const data = await listOrders()
      setOrders(data)
    } catch {
      setError('Не вдалося завантажити замовлення.')
    }
  }, [])

  useEffect(() => {
    refreshOrders()
  }, [refreshOrders])

  useEffect(() => {
    if (!orders.length) {
      setSelectedOrderId('')
      return
    }
    setSelectedOrderId((current) => {
      if (current && orders.some((o) => o.orderId === current)) return current
      return orders[0].orderId
    })
  }, [orders])

  const selectedOrder = orders.find((order) => order.orderId === selectedOrderId) || null

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const byStatus = statusFilter === 'all' || order.status === statusFilter
      const text = `${order.orderId} ${order.client?.name || ''} ${order.vin || ''}`.toLowerCase()
      const bySearch = !search.trim() || text.includes(search.trim().toLowerCase())
      return byStatus && bySearch
    })
  }, [orders, search, statusFilter])

  const stats = useMemo(
    () => ({
      total: orders.length,
      inProgress: orders.filter((o) => o.status === 'in-repair').length,
      completed: orders.filter((o) => o.status === 'completed').length,
    }),
    [orders],
  )

  const onCreateOrder = async (event) => {
    event.preventDefault()
    setSaving(true)
    setError('')
    if (form.year.length === 4 && !isValidYearDigits(form.year)) {
      setError('Вкажіть коректний рік авто (1900–2035).')
      setSaving(false)
      return
    }
    try {
      const payload = {
        vin: form.vin.toUpperCase(),
        licensePlate: form.licensePlate,
        car: { make: form.make, model: form.model, year: Number(form.year || 0), color: '' },
        client: { uid: null, name: form.clientName, phone: form.phone },
        master: { name: form.masterName, id: `master-${form.masterName.toLowerCase().replaceAll(' ', '-')}` },
        issueDescription: form.issueDescription,
        currentStage: 1,
        stages: stageTemplate.map((stage) => ({
          ...stage,
          description: stage.id === 1 ? 'Авто прийнято в роботу' : 'Очікується',
          isCompleted: stage.id === 1,
          completedAt: stage.id === 1 ? new Date().toISOString() : null,
          notes: '',
        })),
        masterComments: [],
        costs: [],
        totalCost: 0,
        status: 'received',
        estimatedDate: form.estimatedDate || null,
      }
      const newOrderId = await createOrder(payload)
      await refreshOrders()
      setSelectedOrderId(newOrderId)
      setForm({
        clientName: '',
        phone: '',
        make: '',
        model: '',
        year: '',
        vin: '',
        licensePlate: '',
        issueDescription: '',
        masterName: '',
        estimatedDate: '',
      })
    } catch {
      setError('Не вдалося створити замовлення у Firebase.')
    } finally {
      setSaving(false)
    }
  }

  const onUpdateMeta = async (patch) => {
    if (!selectedOrder) return
    setSaving(true)
    try {
      await updateOrder(selectedOrder.orderId, patch)
      await refreshOrders()
    } catch {
      setError('Не вдалося зберегти зміни замовлення.')
    } finally {
      setSaving(false)
    }
  }

  const onSetStage = async (stageId) => {
    if (!selectedOrder) return
    const nextStages = (selectedOrder.stages || stageTemplate).map((stage) => ({
      ...stage,
      isCompleted: stage.id <= stageId,
      completedAt: stage.id <= stageId ? stage.completedAt || new Date().toISOString() : null,
    }))
    await onUpdateMeta({ currentStage: stageId, stages: nextStages })
  }

  const onAddComment = async () => {
    if (!selectedOrder || !newComment.trim()) return
    setSaving(true)
    try {
      await addOrderComment(selectedOrder.orderId, {
        text: newComment.trim(),
        masterName: selectedOrder.master?.name || 'Майстер',
      })
      setNewComment('')
      await refreshOrders()
    } catch {
      setError('Не вдалося додати коментар.')
    } finally {
      setSaving(false)
    }
  }

  const onAddCost = async () => {
    if (!selectedOrder || !newCost.item.trim()) return
    const costs = [
      ...(selectedOrder.costs || []),
      { item: newCost.item.trim(), type: newCost.type, price: Number(newCost.price || 0) },
    ]
    await onUpdateMeta({ costs, totalCost: calculateTotalCost(costs) })
    setNewCost({ item: '', type: 'part', price: '' })
  }

  const confirmDelete = async () => {
    if (!deleteTarget) return
    setSaving(true)
    setError('')
    try {
      await deleteOrder(deleteTarget.orderId)
      if (selectedOrderId === deleteTarget.orderId) setSelectedOrderId('')
      setDeleteTarget(null)
      await refreshOrders()
    } catch {
      setError('Не вдалося видалити замовлення.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="admin-page">
      <div className="admin-page__inner">
        <div className="admin-page__header">
          <h1 className="admin-page__title">Панель адміністратора</h1>
          <Link to="/tracker" className="admin-back">
            ← До трекера
          </Link>
        </div>

        {error ? <p className="admin-error">{error}</p> : null}

        <div className="admin-stats">
          <div className="admin-stat">
            Всього замовлень
            <strong>{stats.total}</strong>
          </div>
          <div className="admin-stat">
            У ремонті
            <strong>{stats.inProgress}</strong>
          </div>
          <div className="admin-stat">
            Завершено
            <strong>{stats.completed}</strong>
          </div>
        </div>

        <section className="admin-grid">
          <div className="admin-panel">
            <div className="admin-filters">
              <input
                className="admin-input"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Пошук: клієнт / VIN / замовлення"
              />
              <select
                className="admin-select"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="all">Усі статуси</option>
                {ORDER_STATUS_KEYS.map((key) => (
                  <option key={key} value={key}>
                    {ORDER_STATUS_LABELS[key]}
                  </option>
                ))}
              </select>
            </div>
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Замовлення</th>
                    <th>Клієнт</th>
                    <th>VIN</th>
                    <th>Статус</th>
                    <th>Оновлено</th>
                    <th>Сума</th>
                    <th aria-label="Видалити" />
                  </tr>
                </thead>
                <tbody>
                  {filteredOrders.map((order) => (
                    <tr
                      key={order.orderId}
                      className={selectedOrderId === order.orderId ? 'is-selected' : ''}
                    >
                      <td
                        className="admin-table__id"
                        onClick={() => setSelectedOrderId(order.orderId)}
                        onKeyDown={(e) => e.key === 'Enter' && setSelectedOrderId(order.orderId)}
                        role="button"
                        tabIndex={0}
                      >
                        {order.orderId}
                      </td>
                      <td>{order.client?.name}</td>
                      <td>{order.vin}</td>
                      <td>{formatOrderStatus(order.status)}</td>
                      <td>{formatDate(order.updatedAt)}</td>
                      <td>{formatCost(order.totalCost)}</td>
                      <td>
                        <button
                          type="button"
                          className="admin-icon-btn"
                          onClick={() => setDeleteTarget(order)}
                          aria-label="Видалити замовлення"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <form className="admin-panel" onSubmit={onCreateOrder}>
            <h2 className="admin-form-title">Створити нове замовлення</h2>
            <div className="admin-form-grid">
              <input
                value={form.clientName}
                onChange={(e) => setForm((p) => ({ ...p, clientName: e.target.value }))}
                placeholder="Ім'я клієнта"
              />
              <input
                value={form.phone}
                onChange={(e) =>
                  setForm((p) => ({ ...p, phone: formatPhoneUaMask(phoneDigitsFromMasked(e.target.value)) }))
                }
                placeholder="+(097) 315-17-56"
                inputMode="tel"
                autoComplete="tel"
                maxLength={18}
              />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.5rem' }}>
                <input
                  value={form.make}
                  onChange={(e) => setForm((p) => ({ ...p, make: e.target.value }))}
                  placeholder="Марка"
                />
                <input
                  value={form.model}
                  onChange={(e) => setForm((p) => ({ ...p, model: e.target.value }))}
                  placeholder="Модель"
                />
                <input
                  value={form.year}
                  onChange={(e) => setForm((p) => ({ ...p, year: sanitizeYear(e.target.value) }))}
                  placeholder="Рік"
                  inputMode="numeric"
                  maxLength={4}
                />
              </div>
              <input
                value={form.vin}
                onChange={(e) => setForm((p) => ({ ...p, vin: sanitizeVin(e.target.value) }))}
                placeholder="VIN (17 символів)"
                maxLength={17}
                autoCapitalize="characters"
                spellCheck={false}
              />
              <input
                value={form.licensePlate}
                onChange={(e) => setForm((p) => ({ ...p, licensePlate: sanitizeLicensePlate(e.target.value) }))}
                placeholder="Держномер"
                maxLength={10}
                autoCapitalize="characters"
                spellCheck={false}
              />
              <textarea
                value={form.issueDescription}
                onChange={(e) => setForm((p) => ({ ...p, issueDescription: e.target.value }))}
                placeholder="Опис проблеми"
                rows={3}
              />
              <input
                value={form.masterName}
                onChange={(e) => setForm((p) => ({ ...p, masterName: e.target.value }))}
                placeholder="Призначити майстра"
              />
              <input
                type="datetime-local"
                value={form.estimatedDate}
                onChange={(e) => setForm((p) => ({ ...p, estimatedDate: e.target.value }))}
              />
              <button type="submit" disabled={saving} className="admin-btn admin-btn--orange">
                {saving ? 'Збереження...' : 'Створити замовлення'}
              </button>
            </div>
          </form>
        </section>

        {selectedOrder ? (
          <section className="admin-edit-grid">
            <div className="admin-panel">
              <div className="admin-edit-header">
                <label htmlFor="order-select">Замовлення для редагування</label>
                <select
                  id="order-select"
                  className="admin-select"
                  style={{ width: '100%', marginTop: '0.35rem' }}
                  value={selectedOrderId}
                  onChange={(e) => setSelectedOrderId(e.target.value)}
                >
                  {orders.map((o) => (
                    <option key={o.orderId} value={o.orderId}>
                      {o.orderId} — {o.client?.name || '—'} ({formatOrderStatus(o.status)})
                    </option>
                  ))}
                </select>
              </div>
              <h3 className="admin-subtitle">Редагування: {selectedOrder.orderId}</h3>
              <span className="admin-label">Статус</span>
              <select
                className="admin-select"
                style={{ width: '100%' }}
                value={selectedOrder.status}
                onChange={(e) => onUpdateMeta({ status: e.target.value })}
              >
                {ORDER_STATUS_KEYS.map((key) => (
                  <option key={key} value={key}>
                    {ORDER_STATUS_LABELS[key]}
                  </option>
                ))}
              </select>
              <span className="admin-label">Поточний етап</span>
              <div className="admin-stage-grid">
                {stageTemplate.map((stage) => (
                  <button
                    key={stage.id}
                    type="button"
                    className={`admin-stage-btn ${selectedOrder.currentStage === stage.id ? 'is-active' : ''}`}
                    onClick={() => onSetStage(stage.id)}
                  >
                    {stage.id}. {stage.title}
                  </button>
                ))}
              </div>
            </div>

            <div className="admin-panel">
              <h3 className="admin-subtitle">Коментарі майстра</h3>
              <div style={{ maxHeight: '14rem', overflow: 'auto' }}>
                {(selectedOrder.masterComments || []).map((comment, index) => (
                  <div
                    key={`${comment.createdAt}-${index}`}
                    style={{
                      padding: '0.5rem',
                      marginBottom: '0.5rem',
                      borderRadius: 'var(--radius-lg)',
                      border: '1px solid var(--color-border)',
                      background: '#fff',
                      fontSize: '0.875rem',
                    }}
                  >
                    <p style={{ margin: 0 }}>{comment.text}</p>
                    <p style={{ margin: '0.35rem 0 0', fontSize: '0.75rem', color: 'var(--color-muted)' }}>
                      {comment.masterName} — {formatDate(comment.createdAt)}
                    </p>
                  </div>
                ))}
              </div>
              <textarea
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                rows={2}
                placeholder="Новий коментар"
                style={{ width: '100%', marginTop: '0.75rem', padding: '0.5rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)' }}
              />
              <button type="button" className="admin-btn admin-btn--orange" style={{ marginTop: '0.5rem', background: '#3b82f6' }} onClick={onAddComment}>
                Додати коментар
              </button>
            </div>

            <div className="admin-panel">
              <h3 className="admin-subtitle">Вартість</h3>
              <div style={{ maxHeight: '14rem', overflow: 'auto' }}>
                {(selectedOrder.costs || []).map((cost, index) => (
                  <div
                    key={`${cost.item}-${index}`}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      padding: '0.5rem',
                      marginBottom: '0.35rem',
                      borderRadius: 'var(--radius-lg)',
                      border: '1px solid var(--color-border)',
                      background: '#fff',
                      fontSize: '0.875rem',
                    }}
                  >
                    <span>
                      {cost.item} ({cost.type === 'labor' ? 'робота' : 'запчастина'})
                    </span>
                    <span>{formatCost(cost.price)}</span>
                  </div>
                ))}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.5rem', marginTop: '0.75rem' }}>
                <input
                  value={newCost.item}
                  onChange={(e) => setNewCost((p) => ({ ...p, item: e.target.value }))}
                  placeholder="Позиція"
                />
                <select
                  value={newCost.type}
                  onChange={(e) => setNewCost((p) => ({ ...p, type: e.target.value }))}
                >
                  <option value="part">Запчастина</option>
                  <option value="labor">Робота</option>
                </select>
                <input
                  value={newCost.price}
                  onChange={(e) => setNewCost((p) => ({ ...p, price: sanitizeMoneyInput(e.target.value) }))}
                  placeholder="Ціна (₴)"
                  inputMode="numeric"
                  maxLength={10}
                />
              </div>
              <button type="button" className="admin-btn admin-btn--orange" style={{ marginTop: '0.5rem' }} onClick={onAddCost}>
                Додати в вартість
              </button>
              <p style={{ marginTop: '0.75rem', fontWeight: 700 }}>
                Разом: {formatCost(calculateTotalCost(selectedOrder.costs || []))}
              </p>
            </div>
          </section>
        ) : null}

        {deleteTarget ? (
          <div className="admin-modal-overlay">
            <div className="admin-modal">
              <p style={{ margin: 0, fontWeight: 700, fontSize: '1.1rem' }}>Видалити замовлення {deleteTarget.orderId}?</p>
              <p style={{ margin: '0.5rem 0 0', fontSize: '0.875rem', color: 'var(--color-muted)' }}>
                Цю дію не можна скасувати.
              </p>
              <div className="admin-modal__actions">
                <button type="button" className="admin-btn" style={{ border: '1px solid var(--color-border)', background: '#fff' }} onClick={() => setDeleteTarget(null)}>
                  Скасувати
                </button>
                <button type="button" className="admin-btn" style={{ background: '#dc2626', color: '#fff' }} onClick={confirmDelete}>
                  Так, видалити
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  )
}

export default AdminPage
