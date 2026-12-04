<template>
  <v-container class="py-10">
    <div class="mb-8 d-flex flex-wrap align-center justify-space-between ga-4">
      <div>
        <div class="text-overline text-primary">Launch Library 2</div>
        <h1 class="text-h3 font-weight-bold">SpaceX Rockets</h1>
        <p class="text-body-1 text-medium-emphasis mt-2">
          Explore the launcher configurations used by SpaceX.
        </p>
      </div>

      <v-btn color="primary" prepend-icon="mdi-plus" @click="isAddDialogOpen = true">
        Add rocket
      </v-btn>
    </div>

    <v-text-field
      v-model="searchQuery"
      class="mb-6"
      clearable
      label="Filter rockets"
      placeholder="Search by name, manufacturer, or description"
      prepend-inner-icon="mdi-magnify"
      variant="outlined"
    />

    <v-select
      v-model="sortOrder"
      class="mb-6"
      :items="sortOptions"
      item-title="label"
      item-value="value"
      label="Sort rockets"
      variant="outlined"
    />

    <v-dialog v-model="isAddDialogOpen" max-width="560">
      <v-card>
        <v-card-title class="pa-6 pb-2">Add a local rocket</v-card-title>

        <v-card-text class="pa-6">
          <v-form @submit.prevent="addRocket">
            <v-text-field
              v-model="newRocketName"
              autofocus
              class="mb-2"
              required
              variant="outlined"
            >
              <template #label>Rocket name <span class="text-error">*</span></template>
            </v-text-field>
            <v-textarea
              v-model="newRocketDescription"
              class="mb-2"
              required
              rows="3"
              variant="outlined"
            >
              <template #label>Description <span class="text-error">*</span></template>
            </v-textarea>
            <v-text-field
              v-model="newRocketImageUrl"
              label="Image URL (optional)"
              type="url"
              variant="outlined"
            />
            <v-text-field
              v-model="newRocketLaunchCost"
              label="Cost per launch (optional)"
              min="0"
              prefix="$"
              type="number"
              variant="outlined"
            />
            <v-text-field
              v-model="newRocketCountry"
              label="Country (optional)"
              variant="outlined"
            />
            <v-text-field
              v-model="newRocketMaidenFlight"
              label="First flight (optional)"
              type="date"
              variant="outlined"
            />

            <div class="d-flex justify-end ga-2 mt-4">
              <v-btn variant="text" @click="closeAddDialog">Cancel</v-btn>
              <v-btn
                color="primary"
                :disabled="!canAddRocket"
                type="submit"
              >
                Add rocket
              </v-btn>
            </div>
          </v-form>
        </v-card-text>
      </v-card>
    </v-dialog>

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

    <v-row v-else-if="paginatedRockets.length">
      <v-col
        v-for="rocket in paginatedRockets"
        :key="rocket.id"
        cols="12"
        sm="6"
        lg="4"
      >
        <v-card
          class="h-100"
          rounded="lg"
          variant="outlined"
          :to="`/rockets/${rocket.id}`"
        >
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
            <v-chip
              v-if="rocket.isLocal"
              class="position-absolute top-0 right-0 ma-3"
              color="secondary"
              size="small"
            >
              Local
            </v-chip>
          </v-img>

          <v-card-item>
            <v-card-title>{{ rocket.name }}</v-card-title>
            <v-card-subtitle>{{ rocket.manufacturer || 'SpaceX' }}</v-card-subtitle>
          </v-card-item>

          <v-card-text>
            {{ rocket.description || 'No description is available for this rocket.' }}
          </v-card-text>

          <v-card-actions>
            <v-btn append-icon="mdi-arrow-right" color="primary" variant="text">
              View details
            </v-btn>
            <v-spacer />
            <v-btn
              v-if="rocket.isLocal"
              aria-label="Delete local rocket"
              icon="mdi-delete-outline"
              color="error"
              size="small"
              variant="text"
              @click.stop="removeLocalRocket(rocket.id)"
            />
          </v-card-actions>
        </v-card>
      </v-col>
    </v-row>

    <v-pagination
      v-if="!isLoading && pageCount > 1"
      v-model="currentPage"
      class="mt-6"
      :length="pageCount"
      rounded="circle"
    />

    <v-empty-state
      v-else
      icon="mdi-rocket-off-outline"
      :title="allRockets.length ? 'No matching rockets' : 'No rockets found'"
      :text="allRockets.length
        ? 'Try a different search term.'
        : 'The API returned no SpaceX launcher configurations.'"
    />
  </v-container>
</template>

<script setup lang="ts">
  import { computed, onMounted, ref, watch } from 'vue'
  import { useRocketStore } from '@/stores/rockets'

  const {
    addLocalRocket,
    allRockets,
    errorMessage,
    sortedRockets,
    isLoading,
    loadRockets,
    removeLocalRocket,
    searchQuery,
    sortOrder,
  } = useRocketStore()

  const sortOptions = [
    { label: 'Alphabetical (A–Z)', value: 'name-asc' },
    { label: 'Cost: highest to lowest', value: 'cost-desc' },
    { label: 'Cost: lowest to highest', value: 'cost-asc' },
    { label: 'First flight: earliest to latest', value: 'flight-asc' },
    { label: 'First flight: latest to earliest', value: 'flight-desc' },
  ]
  const isAddDialogOpen = ref(false)
  const newRocketName = ref('')
  const newRocketDescription = ref('')
  const newRocketImageUrl = ref('')
  const newRocketLaunchCost = ref('')
  const newRocketCountry = ref('')
  const newRocketMaidenFlight = ref('')
  const currentPage = ref(1)
  const pageSize = 9

  const canAddRocket = computed(() => Boolean(
    newRocketName.value.trim() && newRocketDescription.value.trim(),
  ))

  const pageCount = computed(() => Math.max(
    1,
    Math.ceil(sortedRockets.value.length / pageSize),
  ))

  const paginatedRockets = computed(() => {
    const start = (currentPage.value - 1) * pageSize
    return sortedRockets.value.slice(start, start + pageSize)
  })

  function closeAddDialog() {
    isAddDialogOpen.value = false
    newRocketName.value = ''
    newRocketDescription.value = ''
    newRocketImageUrl.value = ''
    newRocketLaunchCost.value = ''
    newRocketCountry.value = ''
    newRocketMaidenFlight.value = ''
  }

  function addRocket() {
    const name = newRocketName.value.trim()
    const description = newRocketDescription.value.trim()
    if (!name || !description) return

    addLocalRocket({
      name,
      description,
      imageUrl: newRocketImageUrl.value.trim() || null,
      launchCost: newRocketLaunchCost.value
        ? Number(newRocketLaunchCost.value)
        : null,
      maidenFlight: newRocketMaidenFlight.value || null,
      manufacturer: 'SpaceX',
      country: newRocketCountry.value.trim() || null,
    })

    closeAddDialog()
  }

  watch(
    () => [searchQuery.value, sortedRockets.value.length],
    () => {
      currentPage.value = 1
    },
  )

  onMounted(() => {
    loadRockets().catch(() => undefined)
  })
</script>
