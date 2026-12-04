import { afterEach, describe, expect, it, vi } from 'vitest'
import { fetchRocket, fetchRockets } from '@/services/rocketApi'

const apiRocket = {
  id: 164,
  name: 'Falcon 9',
  full_name: 'Falcon 9 Block 5',
  description: 'A reusable launch vehicle.',
  image_url: 'https://example.com/falcon-9.jpg',
  launch_cost: 67000000,
  maiden_flight: '2018-05-11',
  manufacturer: {
    name: 'SpaceX',
    country_code: 'US',
  },
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('fetchRockets', () => {
  it('returns the rockets received when the API returns fewer than expected', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(
      new Response(JSON.stringify({
        count: 13,
        next: null,
        previous: null,
        results: [apiRocket],
      }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    ))

    const rockets = await fetchRockets()

    expect(rockets).toHaveLength(1)
    expect(rockets[0].name).toBe('Falcon 9 Block 5')
  })

  it('returns an empty list when the API returns no rockets', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(
      new Response(JSON.stringify({
        count: 13,
        next: null,
        previous: null,
        results: [],
      }), { status: 200 }),
    ))

    await expect(fetchRockets()).resolves.toEqual([])
  })
})

describe('fetchRocket', () => {
  it('throws when an individual rocket request fails', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(
      new Response('Not found', { status: 404 }),
    ))

    await expect(fetchRocket(164)).rejects.toThrow(
      'Rocket API request failed (404)',
    )
  })
})
