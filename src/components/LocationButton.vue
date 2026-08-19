<template>
  <div class="location-section">
    <button
      type="button"
      class="location-button"
      :disabled="loadingLocation"
      @click="$emit('request-location')"
    >
      <span v-if="loadingLocation">Obtendo localização...</span>
      <span v-else-if="location">📍 Localização capturada</span>
      <span v-else>📍 Adicionar localização</span>
    </button>

    <span v-if="location" class="location-coords">
      ({{ location.latitude.toFixed(4) }}, {{ location.longitude.toFixed(4) }})
    </span>

    <span v-if="locationError" class="location-error">
      {{ locationError }}
    </span>
  </div>
</template>

<script setup>
defineProps({
  location: {
    type: Object,
    default: null,
  },
  loadingLocation: {
    type: Boolean,
    default: false,
  },
  locationError: {
    type: String,
    default: '',
  },
})

defineEmits(['request-location'])
</script>

<style scoped>
.location-section {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 8px;
}

.location-button {
  padding: 8px 14px;
  background: white;
  border: 1.5px solid #27ae60;
  color: #27ae60;
  border-radius: 6px;
  font-size: 0.875rem;
  cursor: pointer;
  transition: background-color 0.2s;
}

.location-button:hover:not(:disabled) {
  background: #eafaf1;
}

.location-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.location-coords {
  font-size: 0.8rem;
  color: #666;
}

.location-error {
  font-size: 0.8rem;
  color: #c0392b;
}
</style>