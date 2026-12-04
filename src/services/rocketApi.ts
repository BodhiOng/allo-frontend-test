import type { Rocket, RocketApiItem, RocketApiResponse } from '@/types/rocket'
import { mapRocket } from '@/types/rocket'

const API_BASE_URL = 'https://lldev.thespacedevs.com/2.2.0/config/launcher'

async function getJson<T>(url: string): Promise<T> {
  const response = await fetch(url)

  if (!response.ok) {
    throw new Error(`Rocket API request failed (${response.status})`)
  }

  return response.json() as Promise<T>
}

export async function fetchRockets(): Promise<Rocket[]> {
  const params = new URLSearchParams({
    manufacturer__name: 'SpaceX',
    mode: 'detailed',
    limit: '20',
  })
  const data = await getJson<RocketApiResponse>(
    `${API_BASE_URL}/?${params.toString()}`,
  )

  return data.results.map(mapRocket)
}

export async function fetchRocket(id: number): Promise<Rocket> {
  const item = await getJson<RocketApiItem>(
    `${API_BASE_URL}/${id}/?mode=detailed`,
  )

  return mapRocket(item)
}
