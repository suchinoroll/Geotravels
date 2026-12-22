// Read the old editor's paragraphs as plain text. Never mount stored HTML.
export function itinerary(html = '') {
  const intro = { lines: [], photos: [] }
  const days = []
  let current = intro
  const source = (html || '').replace(/<br\s*\/?>|<\/(?:p|div|li|h[1-6])>/gi, '\n')
  for (const part of source.split(/(<img\b[^>]*>)|\r?\n/gi)) {
    if (!part) continue
    if (/^<img\b/i.test(part)) {
      const path = part.match(/\bsrc\s*=\s*["']([^"']+)["']/i)?.[1]
      if (!path) continue
      try {
        const url = new URL(path, 'https://geotravels.ge/')
        if (['geotravels.ge', 'www.geotravels.ge'].includes(url.host) && url.pathname.startsWith('/images/')) {
          current.photos.push('https://geotravels.ge' + url.pathname)
        }
      } catch { /* Ignore malformed old photo URLs. */ }
      continue
    }
    const text = part.replace(/<[^>]*>/g, '').replace(/&nbsp;|&#160;/gi, ' ')
      .replace(/&amp;/g, '&').replace(/&#39;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim()
    if (!text) continue
    const match = text.match(/^(?:day|დღე|день|اليوم)\s*(\d+)\s*[:.–-]?\s*/iu)
    if (match) {
      current = { number: match[1], lines: [], photos: [] }
      days.push(current)
    }
    const line = text.slice(match?.[0].length || 0)
    if (line) current.lines.push(line)
  }
  return { intro, days }
}

export const excludesHotel = text => /do not i[n]?clude (?:the )?cost of (?:the )?hotels?/i.test(text)
