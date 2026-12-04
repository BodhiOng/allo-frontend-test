import { computed, ref } from 'vue'
import { fetchRockets } from '@/services/rocketApi'
import type { Rocket } from '@/types/rocket'

const LOCAL_ROCKETS_KEY = 'allo-local-rockets'
const API_ROCKETS_CACHE_KEY = 'allo-api-rockets-cache'
const API_CACHE_TTL = 10 * 60 * 1000

interface RocketCache {
  savedAt: number
  rockets: Rocket[]
}

function loadApiCache(): RocketCache | null {
  if (typeof window === 'undefined') return null

  try {
    const storedCache = window.sessionStorage.getItem(API_ROCKETS_CACHE_KEY)
    return storedCache ? JSON.parse(storedCache) as RocketCache : null
  } catch {
    return null
  }
}

const apiCache = loadApiCache()
const apiRockets = ref<Rocket[]>(apiCache?.rockets ?? [])
const apiCacheTimestamp = ref(apiCache?.savedAt ?? 0)
const isLoading = ref(false)
const errorMessage = ref('')
const searchQuery = ref('')
export type RocketSort =
  | 'name-asc'
  | 'cost-desc'
  | 'cost-asc'
  | 'flight-asc'
  | 'flight-desc'
const sortOrder = ref<RocketSort>('name-asc')
let activeRequest: Promise<Rocket[]> | null = null

function loadLocalRockets(): Rocket[] {
  if (typeof window === 'undefined') return []

  try {
    const storedRockets = window.localStorage.getItem(LOCAL_ROCKETS_KEY)
    return storedRockets ? JSON.parse(storedRockets) as Rocket[] : []
  } catch {
    return []
  }
}

const localRockets = ref<Rocket[]>(loadLocalRockets())

function saveLocalRockets() {
  if (typeof window === 'undefined') return

  window.localStorage.setItem(
    LOCAL_ROCKETS_KEY,
    JSON.stringify(localRockets.value),
  )
}

function saveApiCache(rockets: Rocket[]) {
  if (typeof window === 'undefined') return

  apiCacheTimestamp.value = Date.now()
  window.sessionStorage.setItem(API_ROCKETS_CACHE_KEY, JSON.stringify({
    rockets,
    savedAt: apiCacheTimestamp.value,
  }))
}

const allRockets = computed(() => [
  ...apiRockets.value,
  ...localRockets.value,
])

const filteredRockets = computed(() => {
  const query = (searchQuery.value ?? '').trim().toLowerCase()

  if (!query) return allRockets.value

  return allRockets.value.filter((rocket) => {
    const searchableText = [
      rocket.name,
      rocket.manufacturer,
      rocket.description,
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase()

    return searchableText.includes(query)
  })
})

const sortedRockets = computed(() => {
  return [...filteredRockets.value].sort((first, second) => {
    if (sortOrder.value === 'name-asc') {
      return first.name.localeCompare(second.name)
    }

    if (sortOrder.value === 'cost-desc' || sortOrder.value === 'cost-asc') {
      if (first.launchCost === null && second.launchCost === null) return 0
      if (first.launchCost === null) return 1
      if (second.launchCost === null) return -1

      return sortOrder.value === 'cost-desc'
        ? second.launchCost - first.launchCost
        : first.launchCost - second.launchCost
    }

    if (!first.maidenFlight && !second.maidenFlight) return 0
    if (!first.maidenFlight) return 1
    if (!second.maidenFlight) return -1

    return sortOrder.value === 'flight-desc'
      ? second.maidenFlight.localeCompare(first.maidenFlight)
      : first.maidenFlight.localeCompare(second.maidenFlight)
  })
})

export function useRocketStore() {
  async function loadRockets(force = false): Promise<Rocket[]> {
    const cacheIsFresh = apiCacheTimestamp.value > 0
      && Date.now() - apiCacheTimestamp.value < API_CACHE_TTL

    if (activeRequest) return activeRequest

    isLoading.value = true
    errorMessage.value = ''

    activeRequest = fetchRockets()
      .then((rockets) => {
        apiRockets.value = rockets
        saveApiCache(rockets)
        return rockets
      })
      .catch((error: unknown) => {
        errorMessage.value = error instanceof Error
          ? error.message
          : 'Please try again in a moment.'
        throw error
      })
      .finally(() => {
        isLoading.value = false
        activeRequest = null
      })

    return activeRequest
  }

  function addLocalRocket(rocket: Omit<Rocket, 'id' | 'isLocal'>) {
    const localRocket: Rocket = {
      ...rocket,
      id: -Date.now(),
      isLocal: true,
    }

    localRockets.value.push(localRocket)
    saveLocalRockets()
    return localRocket
  }

  function findRocket(id: number) {
    return allRockets.value.find((rocket) => rocket.id === id)
  }

  function removeLocalRocket(id: number) {
    localRockets.value = localRockets.value.filter((rocket) => rocket.id !== id)
    saveLocalRockets()
  }

  return {
    allRockets,
    addLocalRocket,
    findRocket,
    filteredRockets,
    errorMessage,
    isLoading,
    loadRockets,
    removeLocalRocket,
    searchQuery,
    sortedRockets,
    sortOrder,
  }
}
