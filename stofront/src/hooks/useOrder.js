import { useEffect, useState } from 'react'
import { findOrderByTrackingId } from '../firebase/orders'

export function useOrder(orderId, mockOrder) {
  const [order, setOrder] = useState(mockOrder || null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let isMounted = true
    async function loadOrder() {
      setIsLoading(true)
      setError('')
      try {
        const firestoreOrder = await findOrderByTrackingId(orderId)
        if (isMounted) {
          setOrder(firestoreOrder || mockOrder || null)
        }
      } catch {
        if (isMounted) {
          setOrder(mockOrder || null)
          setError('Не вдалося завантажити з Firebase. Показано демо-дані.')
        }
      } finally {
        if (isMounted) setIsLoading(false)
      }
    }
    loadOrder()
    return () => {
      isMounted = false
    }
  }, [orderId, mockOrder])

  return { order, isLoading, error }
}
