export interface GeocodingResult {
  display_name: string
  lat: string
  lon: string
}

const BASE_URL = 'https://nominatim.openstreetmap.org'
const cache = new Map<string, GeocodingResult[]>()

let lastRequest = 0
let queue: Promise<unknown> = Promise.resolve()

function request<T>(url: string): Promise<T> {
  const task = queue.then(async () => {
    const delay = Math.max(0, 1100 - (Date.now() - lastRequest))

    if (delay > 0) {
      await new Promise(resolve => setTimeout(resolve, delay))
    }

    lastRequest = Date.now()

    const response = await fetch(url, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(15000),
    })

    if (!response.ok) {
      throw new Error('Location service temporarily unavailable.')
    }

    return await response.json() as T
  })

  queue = task.catch(() => undefined)
  return task
}

export const geocodingService = {
  async search(address: string): Promise<GeocodingResult[]> {
    const query = address.trim()

    if (query.length < 3) {
      throw new Error('Enter at least three characters.')
    }

    const key = query.toLowerCase()
    const cached = cache.get(key)

    if (cached) return cached

    const params = new URLSearchParams({
      q: query,
      format: 'jsonv2',
      limit: '5',
      countrycodes: 'in',
      'accept-language': 'en',
    })

    const results = await request<GeocodingResult[]>(
      `${BASE_URL}/search?${params}`
    )

    cache.set(key, results)
    return results
  },
}
