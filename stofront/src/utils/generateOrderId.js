export function generateOrderId() {
  const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ'
  const numbers = Math.floor(1000 + Math.random() * 9000)
  const prefix = letters[Math.floor(Math.random() * letters.length)]
  const second = letters[Math.floor(Math.random() * letters.length)]
  return `${prefix}${second}${numbers}`
}
