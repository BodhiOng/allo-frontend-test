<template>
  <v-container class="py-10">
    <div class="mb-8">
      <div class="text-overline text-primary">Launch Library 2</div>
      <h1 class="text-h3 font-weight-bold">SpaceX Rockets</h1>
      <p class="text-body-1 text-medium-emphasis mt-2">
        Explore the launcher configurations used by SpaceX.
      </p>
    </div>

    <v-alert
      v-if="errorMessage"
      class="mb-6"
      type="error"
      variant="tonal"
      title="Unable to load rockets"
      :text="errorMessage"
    >
      <template #append>
        <v-btn variant="outlined" @click="loadRockets">Retry</v-btn>
      </template>
    </v-alert>

    <div v-if="isLoading" class="rocket-grid">
      <v-skeleton-loader
        v-for="item in 6"
        :key="item"
        type="card, article"
      />
    </div>

    <v-row v-else-if="rockets.length">
      <v-col
        v-for="rocket in rockets"
        :key="rocket.id"
        cols="12"
        sm="6"
        lg="4"
      >
        <v-card class="h-100" rounded="lg" variant="outlined">
          <v-img
            :src="rocket.imageUrl || undefined"
            height="220"
            cover
            class="bg-surface-variant"
          >
            <template #placeholder>
              <div class="fill-height d-flex align-center justify-center">
                <v-icon icon="mdi-rocket-launch-outline" size="64" />
              </div>
            </template>
          </v-img>

          <v-card-item>
            <v-card-title>{{ rocket.name }}</v-card-title>
            <v-card-subtitle>{{ rocket.manufacturer || 'SpaceX' }}</v-card-subtitle>
          </v-card-item>

          <v-card-text>
            {{ rocket.description || 'No description is available for this rocket.' }}
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <v-empty-state
      v-else
      icon="mdi-rocket-off-outline"
      title="No rockets found"
      text="The API returned no SpaceX launcher configurations."
    />
  </v-container>
</template>

<script setup lang="ts">
  import { onMounted, ref } from 'vue'
  import { fetchRockets } from '@/services/rocketApi'
  import type { Rocket } from '@/types/rocket'

  const rockets = ref<Rocket[]>([])
  const isLoading = ref(true)
  const errorMessage = ref('')

  async function loadRockets() {
    isLoading.value = true
    errorMessage.value = ''

    try {
      rockets.value = await fetchRockets()
    } catch (error) {
      errorMessage.value = error instanceof Error
        ? error.message
        : 'Please try again in a moment.'
    } finally {
      isLoading.value = false
    }
  }

  onMounted(loadRockets)
</script>
