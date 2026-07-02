export const ORDER_STATUS_LABELS = {
  received: 'Прийнято',
  diagnostics: 'Діагностика',
  'parts-ordered': 'Запчастини замовлено',
  'in-repair': 'У ремонті',
  'quality-check': 'Контроль якості',
  ready: 'Готово до видачі',
  completed: 'Завершено',
}

export const ORDER_STATUS_KEYS = Object.keys(ORDER_STATUS_LABELS)

export function formatOrderStatus(status) {
  return ORDER_STATUS_LABELS[status] || status
}
