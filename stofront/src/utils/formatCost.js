export function formatCost(value) {
  return new Intl.NumberFormat('uk-UA', { style: 'currency', currency: 'UAH', maximumFractionDigits: 0 }).format(
    Number(value) || 0,
  )
}
