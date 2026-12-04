<template>
  <v-container class="py-10">
    <v-btn
      class="mb-8"
      prepend-icon="mdi-arrow-left"
      to="/"
      variant="text"
    >
      Back to rockets
    </v-btn>

    <v-alert
      v-if="errorMessage"
      class="mb-6"
      type="error"
      variant="tonal"
      title="Unable to load rocket"
      :text="errorMessage"
    >
      <template #append>
        <v-btn variant="outlined" @click="loadRocket">Retry</v-btn>
      </template>
    </v-alert>

    <v-skeleton-loader v-if="isLoading" type="card, article" />

    <v-card v-else-if="rocket" rounded="lg" variant="outlined">
      <v-row no-gutters>
        <v-col cols="12" md="5">
          <v-img
            :src="rocket.imageUrl || undefined"
            class="h-100 bg-surface-variant"
            min-height="320"
            cover
          >
            <template #placeholder>
              <div class="fill-height d-flex align-center justify-center">
                <v-icon icon="mdi-rocket-launch-outline" size="96" />
              </div>
            </template>
          </v-img>
        </v-col>

        <v-col cols="12" md="7">
          <v-card-item class="pa-6 pb-2">
            <v-card-subtitle>{{ rocket.manufacturer || 'Manufacturer unavailable' }}</v-card-subtitle>
            <v-card-title class="text-h4 px-0">{{ rocket.name }}</v-card-title>
          </v-card-item>

          <v-card-text class="px-6">
            <p class="text-body-1 mb-8">
              {{ rocket.description || 'No description is available for this rocket.' }}
            </p>

            <v-row>
              <v-col cols="12" sm="4">
                <div class="text-caption text-medium-emphasis">Cost per launch</div>
                <div class="text-body-1 font-weight-medium">{{ formatCost(rocket.launchCost) }}</div>
              </v-col>
              <v-col cols="12" sm="4">
                <div class="text-caption text-medium-emphasis">Country</div>
                <div class="text-body-1 font-weight-medium">{{ rocket.country || 'Not available' }}</div>
              </v-col>
              <v-col cols="12" sm="4">
                <div class="text-caption text-medium-emphasis">First flight</div>
                <div class="text-body-1 font-weight-medium">{{ formatDate(rocket.maidenFlight) }}</div>
              </v-col>
            </v-row>
          </v-card-text>
        </v-col>
      </v-row>
    </v-card>
  </v-container>
</template>

<script setup lang="ts">
  import { onMounted, ref, watch } from 'vue'
  import { useRoute } from 'vue-router'
  import { fetchRocket } from '@/services/rocketApi'
  import { useRocketStore } from '@/stores/rockets'
  import type { Rocket } from '@/types/rocket'

  const route = useRoute()
  const { findRocket, loadRockets } = useRocketStore()
  const rocket = ref<Rocket | null>(null)
  const isLoading = ref(true)
  const errorMessage = ref('')

  function formatCost(cost: number | null) {
    return cost === null
      ? 'Not available'
      : new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        maximumFractionDigits: 0,
      }).format(cost)
  }

  function formatDate(date: string | null) {
    if (!date) return 'Not available'

    return new Intl.DateTimeFormat('en-US', {
      dateStyle: 'long',
    }).format(new Date(`${date}T00:00:00`))
  }

  async function loadRocket() {
    const id = Number(route.params.id)

    if (!Number.isInteger(id)) {
      errorMessage.value = 'This rocket ID is not valid.'
      isLoading.value = false
      return
    }

    isLoading.value = true
    errorMessage.value = ''
    rocket.value = null

    try {
      const cachedRocket = findRocket(id)

      if (cachedRocket) {
        rocket.value = cachedRocket
      } else if (id < 0) {
        throw new Error('This local rocket is no longer available.')
      } else {
        await loadRockets()
        rocket.value = findRocket(id) || (await fetchRocket(id))
      }
    } catch (error) {
      errorMessage.value = error instanceof Error
        ? error.message
        : 'Please try again in a moment.'
    } finally {
      isLoading.value = false
    }
  }

  onMounted(loadRocket)
  watch(() => route.params.id, loadRocket)
</script>
