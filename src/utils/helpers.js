export function uid() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 6)
}

export function parseTime(str) {
  const [h, m] = str.split(':').map(Number)
  return h * 60 + m
}

export function formatTime(min) {
  const h = Math.floor(min / 60)
  const m = min % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

export function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj))
}

export function areTimesOverlap(a1, a2, b1, b2) {
  return a1 < b2 && b1 < a2
}