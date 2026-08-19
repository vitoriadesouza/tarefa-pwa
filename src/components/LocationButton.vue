<!-- src/components/LocationButton.vue -->
<template>
  <div class="location-section">
    <div class="button-group">
      <button
        type="button"
        class="location-button"
        :disabled="loadingLocation"
        @click="$emit('request-location')"
      >
        {{ loadingLocation ? 'Obtendo localização...' : (location ? 'Substituir localização' : 'Obter Localização') }}
      </button>

      <button
        v-if="location"
        type="button"
        class="remove-button"
        @click="$emit('clear-location')"
      >
        Remover localização
      </button>
    </div>

    <div v-if="location" class="location-info">
      <small v-if="location.label" class="location-label">
        📍 {{ location.label }}
      </small>
      <small class="location-coords">
        Lat: {{ location.latitude?.toFixed(4) }}, Lng: {{ location.longitude?.toFixed(4) }}
      </small>
      <small v-if="formattedDateTime" class="location-time">
        Obtido em: {{ formattedDateTime }}
      </small>
    </div>

    <div v-if="locationError" class="location-error">
      {{ locationError }}
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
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

defineEmits(['request-location', 'clear-location'])

const formattedDateTime = computed(() => {
  if (!props.location?.timestamp) return ''
  const date = new Date(props.location.timestamp)
  return date.toLocaleString('pt-BR')
})
</script>

<style scoped>
.location-section {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 8px;
}

.button-group {
  display: flex;
  gap: 8px;
  align-items: center;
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

.remove-button {
  padding: 8px 12px;
  background: transparent;
  border: 1px solid #e74c3c;
  color: #e74c3c;
  border-radius: 6px;
  font-size: 0.85rem;
  cursor: pointer;
}

.remove-button:hover {
  background: #fdf2f2;
}

.location-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.location-label {
  font-size: 0.85rem;
  font-weight: 600;
  color: #2c3e50;
}

.location-coords {
  font-size: 0.8rem;
  color: #666;
}

.location-time {
  font-size: 0.75rem;
  color: #888;
}

.location-error {
  font-size: 0.8rem;
  color: #c0392b;
}
</style>