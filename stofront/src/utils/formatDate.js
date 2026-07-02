export function formatDate(input) {
  if (!input) return '-'
  const date = input?.seconds ? new Date(input.seconds * 1000) : new Date(input)
  return date.toLocaleString('uk-UA', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}
