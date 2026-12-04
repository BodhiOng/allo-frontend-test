export interface RocketManufacturer {
  name: string
  country_code: string | null
}

export interface RocketApiItem {
  id: number
  name: string
  full_name: string
  description?: string | null
  launch_cost: number | null
  maiden_flight: string | null
  image_url: string | null
  manufacturer: RocketManufacturer | null
}

export interface RocketApiResponse {
  count: number
  next: string | null
  previous: string | null
  results: RocketApiItem[]
}

export interface Rocket {
  id: number
  isLocal: boolean
  name: string
  description: string | null
  imageUrl: string | null
  launchCost: number | null
  maidenFlight: string | null
  manufacturer: string | null
  country: string | null
}

export function mapRocket(item: RocketApiItem): Rocket {
  return {
    id: item.id,
    isLocal: false,
    name: item.full_name || item.name,
    description: item.description || null,
    imageUrl: item.image_url,
    launchCost: item.launch_cost,
    maidenFlight: item.maiden_flight,
    manufacturer: item.manufacturer?.name ?? null,
    country: item.manufacturer?.country_code ?? null,
  }
}
