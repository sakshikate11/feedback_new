import React, { createContext, useContext, useMemo, useState } from 'react'
import { analyzeSentiment } from '../utils/sentiment'

const STORAGE_KEY = 'smart-feedback-data-react-v1'

const DEFAULT_PRODUCTS = [
  { id: 'p-1', name: 'Aurora Headphones' },
  { id: 'p-2', name: 'Nimbus Keyboard' },
  { id: 'p-3', name: 'Atlas Backpack' },
  { id: 'p-4', name: 'Solace Chair' },
]

const defaultData = { products: DEFAULT_PRODUCTS.map(p => ({ ...p, status: 'none' })), reviews: [] }

const API_URL = import.meta?.env?.VITE_API_URL

async function load() {
  // If API configured, try to load from server
  if (API_URL) {
    try {
      const [pRes, rRes] = await Promise.all([
        fetch(`${API_URL}/products`),
        fetch(`${API_URL}/reviews`),
      ])
      if (pRes.ok && rRes.ok) {
        const products = await pRes.json()
        const reviews = await rRes.json()
        return { products, reviews }
      }
    } catch (_) {
      // fall back to local storage
    }
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return defaultData
    const parsed = JSON.parse(raw)
    const products = (parsed.products?.length ? parsed.products : DEFAULT_PRODUCTS).map(p => ({ status: 'none', ...p }))
    return { products, reviews: parsed.reviews || [] }
  } catch {
    return defaultData
  }
}

function persist(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}

const FeedbackCtx = createContext(null)

export function FeedbackProvider({ children }) {
  const [data, setData] = useState(defaultData)

  React.useEffect(() => {
    (async () => {
      const loaded = await load()
      setData(loaded)
    })()
  }, [])

  const value = useMemo(() => ({
    ...data,
    addReview: async (partial) => {
      const sentiment = analyzeSentiment(partial.text)
      if (API_URL) {
        try {
          const res = await fetch(`${API_URL}/reviews`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ...partial, sentiment: sentiment.label })
          })
          if (res.ok) {
            const created = await res.json()
            setData({ ...data, reviews: [created, ...data.reviews] })
            return
          }
        } catch (_) {}
      }
      const next = { id: `r-${Date.now()}`, createdAt: Date.now(), thumbsUp: 0, thumbsDown: 0, sentiment: sentiment.label, ...partial }
      const updated = { ...data, reviews: [next, ...data.reviews] }
      setData(updated)
      persist(updated)
    },
    vote: async (reviewId, isUp) => {
      if (API_URL) {
        try { await fetch(`${API_URL}/reviews/${reviewId}/vote`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ isUp }) }) } catch (_) {}
      }
      const updatedReviews = data.reviews.map((r) =>
        r.id === reviewId ? { ...r, thumbsUp: r.thumbsUp + (isUp ? 1 : 0), thumbsDown: r.thumbsDown + (!isUp ? 1 : 0) } : r
      )
      const updated = { ...data, reviews: updatedReviews }
      setData(updated)
      persist(updated)
    },
    setProductStatus: async (productId, status) => {
      if (API_URL) {
        try { await fetch(`${API_URL}/products/${productId}/status`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status }) }) } catch (_) {}
      }
      const products = data.products.map(p => p.id === productId ? { ...p, status } : p)
      const updated = { ...data, products }
      setData(updated)
      persist(updated)
    }
  }), [data])

  return <FeedbackCtx.Provider value={value}>{children}</FeedbackCtx.Provider>
}

export function useFeedback() {
  const ctx = useContext(FeedbackCtx)
  if (!ctx) throw new Error('FeedbackContext missing provider')
  return ctx
}

export const REVIEW_TAGS = [
  { id: 'best-seller', label: 'Best seller' },
  { id: 'needs-improvement', label: 'Needs improvement' },
  { id: 'quality', label: 'Quality' },
  { id: 'value', label: 'Value for money' },
  { id: 'shipping', label: 'Shipping' },
  { id: 'support', label: 'Support' },
]


