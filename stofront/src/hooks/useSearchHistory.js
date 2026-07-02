import { useState } from 'react'

const HISTORY_KEY = 'sto-search-history'

function getInitialHistory() {
  const raw = localStorage.getItem(HISTORY_KEY)
  if (!raw) return []
  try {
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function useSearchHistory() {
  const [history, setHistory] = useState(getInitialHistory)

  const addSearch = (value) => {
    const normalized = value.trim().toUpperCase()
    if (!normalized) return
    const next = [normalized, ...history.filter((item) => item !== normalized)].slice(0, 6)
    setHistory(next)
    localStorage.setItem(HISTORY_KEY, JSON.stringify(next))
  }

  return { history, addSearch }
}
