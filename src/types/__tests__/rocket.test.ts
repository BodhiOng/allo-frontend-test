import { describe, expect, it } from 'vitest'
import { mapRocket } from '@/types/rocket'

describe('mapRocket', () => {
  it('preserves missing image, description, and peripheral details as null', () => {
    const rocket = mapRocket({
      id: 164,
      name: 'Test rocket',
      full_name: 'Test rocket',
      launch_cost: null,
      maiden_flight: null,
      image_url: null,
      manufacturer: null,
    })

    expect(rocket).toMatchObject({
      id: 164,
      name: 'Test rocket',
      description: null,
      imageUrl: null,
      launchCost: null,
      maidenFlight: null,
      manufacturer: null,
      country: null,
    })
  })
})
