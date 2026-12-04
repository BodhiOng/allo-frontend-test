import { computed, ref } from 'vue'
import type { Rocket } from '@/types/rocket'

const LOCAL_ROCKETS_KEY = 'allo-local-rockets'

const apiRockets = ref<Rocket[]>([])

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
  window.localStorage.setItem(
    LOCAL_ROCKETS_KEY,
    JSON.stringify(localRockets.value),
  )
}

const allRockets = computed(() => [
  ...apiRockets.value,
  ...localRockets.value,
])

export function useRocketStore() {
  function setApiRockets(rockets: Rocket[]) {
    apiRockets.value = rockets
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
    removeLocalRocket,
    setApiRockets,
  }
}
