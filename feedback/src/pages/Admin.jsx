import { useMemo, useState } from 'react'
import { Bar, Doughnut, Line } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  Tooltip,
  Legend,
} from 'chart.js'
import { REVIEW_TAGS, useFeedback } from '../store/FeedbackContext'

ChartJS.register(CategoryScale, LinearScale, BarElement, PointElement, LineElement, ArcElement, Tooltip, Legend)

export default function Admin() {
  const { products, reviews } = useFeedback()
  const [productFilter, setProductFilter] = useState('all')

  const total = reviews.length
  const avg = useMemo(() => (total ? +(reviews.reduce((a, b) => a + b.rating, 0) / total).toFixed(2) : 0), [reviews])
  const positive = reviews.filter((r) => r.rating >= 4).length
  const negative = reviews.filter((r) => r.rating <= 2).length

  const ratingsBuckets = [1,2,3,4,5].map((n) => reviews.filter(r => r.rating === n).length)
  const tagsCounts = REVIEW_TAGS.map(t => reviews.filter(r => r.tags?.includes(t.id)).length)

  const byDay = new Map()
  for (const r of reviews) {
    const d = new Date(r.createdAt)
    const key = new Date(d.getFullYear(), d.getMonth(), d.getDate()).toISOString()
    byDay.set(key, (byDay.get(key) || 0) + 1)
  }
  const trendEntries = Array.from(byDay.entries()).sort((a,b) => a[0].localeCompare(b[0]))
  const trendLabels = trendEntries.map(([d]) => new Date(d).toLocaleDateString())
  const trendValues = trendEntries.map(([,c]) => c)

  const negatives = reviews.filter(r => r.rating <= 2 && (productFilter === 'all' || r.productId === productFilter)).slice(0, 20)

  return (
    <section className="view active">
      <div className="grid admin-grid">
        <div className="card kpis">
          <div className="kpi"><div className="kpi-label">Total reviews</div><div className="kpi-value">{total}</div></div>
          <div className="kpi"><div className="kpi-label">Avg rating</div><div className="kpi-value">{avg.toFixed(2)}</div></div>
          <div className="kpi"><div className="kpi-label">Positive</div><div className="kpi-value">{positive}</div></div>
          <div className="kpi"><div className="kpi-label">Negative</div><div className="kpi-value">{negative}</div></div>
        </div>

        <div className="card"><h3 className="card-title">Ratings distribution</h3>
          <Bar data={{ labels: ['1★','2★','3★','4★','5★'], datasets:[{label:'Count', data:ratingsBuckets, backgroundColor:'#4f8cff'}] }} options={{plugins:{legend:{display:false}}, responsive:true, scales:{y:{beginAtZero:true}}}} />
        </div>

        <div className="card"><h3 className="card-title">Tags</h3>
          <Doughnut data={{ labels: REVIEW_TAGS.map(t => t.label), datasets:[{ data:tagsCounts, backgroundColor:['#4f8cff','#00c389','#ffb020','#ff6b6b','#a78bfa','#22d3ee'], borderWidth:0 }] }} options={{plugins:{legend:{position:'bottom'}}}} />
        </div>

        <div className="card wide"><h3 className="card-title">Reviews over time</h3>
          <Line data={{ labels: trendLabels, datasets:[{label:'Reviews', data:trendValues, borderColor:'#4f8cff', tension:.35}] }} options={{plugins:{legend:{display:false}}, scales:{y:{beginAtZero:true, ticks:{precision:0}}}}} />
        </div>

        <div className="card wide">
          <div className="card-title-row">
            <h3 className="card-title">Most negative reviews</h3>
            <select className="select" value={productFilter} onChange={(e)=>setProductFilter(e.target.value)}>
              <option value="all">All products</option>
              {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>
          <table className="table">
            <thead><tr><th>Product</th><th>Rating</th><th>Review</th><th>Thumbs</th></tr></thead>
            <tbody>
              {negatives.map(r => (
                <tr key={r.id}>
                  <td>{products.find(p=>p.id===r.productId)?.name || r.productId}</td>
                  <td>{'★'.repeat(r.rating)}{'☆'.repeat(5-r.rating)}</td>
                  <td>{r.text}</td>
                  <td>{r.thumbsUp} / {r.thumbsDown}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  )
}


