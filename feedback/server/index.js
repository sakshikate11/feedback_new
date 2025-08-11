import express from 'express'
import cors from 'cors'
import { nanoid } from 'nanoid'
import fs from 'fs'
import path from 'path'

const app = express()
const PORT = process.env.PORT || 8080
const DATA_FILE = path.join(process.cwd(), 'server', 'data.json')

app.use(cors())
app.use(express.json())

function load() {
  try { return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8')) } catch { return { products: [], reviews: [] } }
}
function save(data) { fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2)) }

app.get('/health', (_req, res) => res.json({ ok: true }))

// Products
app.get('/products', (_req, res) => {
  const data = load();
  res.json(data.products)
})

// Reviews for a product
app.get('/reviews', (req, res) => {
  const { productId } = req.query
  const data = load();
  const items = productId ? data.reviews.filter(r => r.productId === productId) : data.reviews
  res.json(items.sort((a,b)=>b.createdAt-a.createdAt))
})

app.post('/reviews', (req, res) => {
  const body = req.body || {}
  if (!body.productId || !body.rating) return res.status(400).json({ error: 'productId and rating required' })
  const data = load();
  const review = { id: nanoid(), createdAt: Date.now(), thumbsUp: 0, thumbsDown: 0, sentiment: body.sentiment || 'neutral', text: body.text||'', tags: body.tags||[], rating: body.rating, productId: body.productId }
  data.reviews.unshift(review)
  save(data)
  res.status(201).json(review)
})

app.post('/reviews/:id/vote', (req, res) => {
  const isUp = !!req.body?.isUp
  const data = load();
  const r = data.reviews.find(x => x.id === req.params.id)
  if (!r) return res.status(404).json({ error: 'not found' })
  if (isUp) r.thumbsUp++; else r.thumbsDown++
  save(data)
  res.json(r)
})

app.post('/products', (req, res) => {
  const name = req.body?.name?.trim()
  if (!name) return res.status(400).json({ error: 'name required' })
  const data = load();
  const product = { id: nanoid(), name, status: 'none' }
  data.products.push(product)
  save(data)
  res.status(201).json(product)
})

app.patch('/products/:id/status', (req, res) => {
  const status = req.body?.status
  const data = load();
  const p = data.products.find(x => x.id === req.params.id)
  if (!p) return res.status(404).json({ error: 'not found' })
  p.status = status
  save(data)
  res.json(p)
})

app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`))


