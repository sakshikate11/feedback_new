import { useMemo, useState } from 'react'
import { REVIEW_TAGS, useFeedback } from '../store/FeedbackContext'

export default function Shopper() {
  const { products, reviews, addReview, vote } = useFeedback()
  const [currentProductId, setCurrentProductId] = useState(products[0]?.id)
  const [rating, setRating] = useState(0)
  const [text, setText] = useState('')
  const [activeTags, setActiveTags] = useState([])
  const [sort, setSort] = useState('new')
  const product = products.find((p) => p.id === currentProductId)

  const productReviews = useMemo(() => {
    const list = reviews.filter((r) => r.productId === currentProductId)
    return list.sort((a, b) => {
      if (sort === 'top') return b.rating - a.rating || b.createdAt - a.createdAt
      if (sort === 'helpful') return (b.thumbsUp - b.thumbsDown) - (a.thumbsUp - a.thumbsDown) || b.createdAt - a.createdAt
      return b.createdAt - a.createdAt
    })
  }, [reviews, currentProductId, sort])

  const avg = useMemo(() => {
    const list = reviews.filter((r) => r.productId === currentProductId)
    if (!list.length) return 0
    return +(list.reduce((a, b) => a + b.rating, 0) / list.length).toFixed(2)
  }, [reviews, currentProductId])

  function toggleTag(id) { setActiveTags((t) => (t.includes(id) ? t.filter((x) => x !== id) : [...t, id])) }
  function submit() {
    if (!currentProductId || rating < 1) return
    addReview({ productId: currentProductId, rating, text: text.trim(), tags: activeTags })
    setRating(0); setText(''); setActiveTags([])
  }

  return (
    <section className="view active">
      <div className="grid two-cols">
        <aside>
          <div className="card">
            <h2 className="card-title">Products</h2>
            <ul className="product-list">
              {products.map((p) => (
                <li key={p.id}><button className={p.id === currentProductId ? 'active' : ''} onClick={() => setCurrentProductId(p.id)}>{p.name}</button></li>
              ))}
            </ul>
          </div>
        </aside>

        <section>
          <div className="card">
            <div className="product-header">
              <div>
                <h2 className="card-title">{product?.name}</h2>
                <p className="muted">Average rating • {avg.toFixed(2)} ({productReviews.length} reviews)</p>
              </div>
              <div className="product-flags">
                {productReviews.length >= 3 && avg >= 4.5 && <span className="flag ok">Best seller</span>}
                {productReviews.length >= 3 && avg < 3 && <span className="flag danger">Needs improvement</span>}
              </div>
            </div>
          </div>

          <div className="card">
            <h3 className="card-title">Leave a review</h3>
            <div className="rating-input" aria-label="Rating from 1 to 5">
              {[1,2,3,4,5].map((n) => (
                <span key={n} className={`rating-star ${rating >= n ? 'selected' : ''}`} onClick={() => setRating(n)}>★</span>
              ))}
            </div>
            <label className="field">
              <span className="label">What best describes your feedback?</span>
              <div className="tag-options">
                {REVIEW_TAGS.map((t) => (
                  <button key={t.id} type="button" className={`tag ${activeTags.includes(t.id) ? 'active' : ''}`} onClick={() => toggleTag(t.id)}>{t.label}</button>
                ))}
              </div>
            </label>
            <label className="field">
              <span className="label">Comments (optional)</span>
              <textarea rows={4} value={text} onChange={(e) => setText(e.target.value)} placeholder="Share details about your experience…" />
            </label>
            <div className="action-row"><button className="primary" onClick={submit}>Submit Review</button></div>
          </div>

          <div className="card">
            <div className="card-title-row">
              <h3 className="card-title">Recent reviews</h3>
              <select className="select" value={sort} onChange={(e) => setSort(e.target.value)}>
                <option value="new">Newest</option>
                <option value="top">Top rated</option>
                <option value="helpful">Most helpful</option>
              </select>
            </div>
            <ul className="reviews-list">
              {productReviews.length === 0 && <li className="muted">No reviews yet. Be the first to review.</li>}
              {productReviews.map((r) => (
                <li key={r.id} className="review">
                  <div className="review-top">
                    <div><div className="stars">{'★'.repeat(r.rating)}{'☆'.repeat(5-r.rating)}</div></div>
                    <div className="thumbs">
                      <button className="thumb" onClick={() => vote(r.id, true)}>👍 <span className="count">{r.thumbsUp}</span></button>
                      <button className="thumb" onClick={() => vote(r.id, false)}>👎 <span className="count">{r.thumbsDown}</span></button>
                    </div>
                  </div>
                  <div className="body">{r.text}</div>
                  <div className="muted small">{(r.tags || []).map((id) => <span key={id} className="flag" style={{marginRight:8}}>{REVIEW_TAGS.find(t=>t.id===id)?.label || id}</span>)}</div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>
    </section>
  )
}


