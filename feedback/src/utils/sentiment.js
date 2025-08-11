const POSITIVE_WORDS = [
  'good','great','excellent','amazing','awesome','love','loved','like','liked','perfect','fast','happy','satisfied','recommend','best','cool','nice','worth','quality'
]
const NEGATIVE_WORDS = [
  'bad','terrible','awful','hate','hated','dislike','broken','slow','late','worst','poor','cheap','buggy','issue','problem','refund','return','damaged','disappointed'
]

export function analyzeSentiment(text = '') {
  const t = text?.toLowerCase?.() || ''
  let score = 0
  for (const w of POSITIVE_WORDS) if (t.includes(w)) score += 1
  for (const w of NEGATIVE_WORDS) if (t.includes(w)) score -= 1
  const label = score > 0 ? 'positive' : score < 0 ? 'negative' : 'neutral'
  return { score, label }
}


