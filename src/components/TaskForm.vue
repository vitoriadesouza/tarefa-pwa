<template>
  <form class="task-form" @submit.prevent="handleSubmit">
    <div class="task-row">
      <input
        v-model="newTask"
        type="text"
        placeholder="O que você precisa fazer hoje?"
        class="task-input"
      />
      <div class="task-actions-primary">
        <button type="submit" class="btn btn-primary" :disabled="uploading">
          <span class="btn-text">{{ editingTask ? 'Alterar' : 'Adicionar' }}</span>
        </button>
        <button
          v-if="editingTask"
          type="button"
          class="btn btn-cancel"
          @click="handleCancel"
        >
          Cancelar
        </button>
      </div>
    </div>

    <!-- Seção de Imagem -->
    <div class="card-section image-section">
      <div v-if="previewUrl || editingTask?.img_url" class="image-preview-wrapper">
        <img
          :src="previewUrl || editingTask?.img_url"
          class="image-preview"
          alt="Imagem da tarefa"
        />
      </div>

      <div class="image-actions">
        <label class="btn btn-outline" :class="{ disabled: uploading }">
          <span v-if="uploading">Enviando...</span>
          <span v-else>Anexar foto</span>
          <input
            type="file"
            accept="image/jpeg,image/png"
            capture="environment"
            class="image-input"
            :disabled="uploading"
            @change="handleImageChange"
          />
        </label>

        <button
          type="button"
          class="btn btn-secondary"
          @click="showCameraCapture = !showCameraCapture"
        >
          <span>{{ showCameraCapture ? 'Fechar câmera' : 'Câmera ao vivo' }}</span>
        </button>
      </div>

      <CameraCapture
        v-if="showCameraCapture"
        class="camera-container"
        @captured="handleCameraCapture"
      />
    </div>

    <!-- Seção de Geolocalização -->
    <div class="card-section location-section">
      <div class="location-actions">
        <button
          type="button"
          class="btn btn-geo"
          :disabled="loadingLocation"
          @click="handleGetLocation"
        >
          <span>{{ loadingLocation ? 'Buscando...' : 'Obter Localização' }}</span>
        </button>

        <button
          v-if="location"
          type="button"
          class="btn btn-danger-link"
          @click="clearLocation"
        >
          Remover Localização
        </button>
      </div>

      <p v-if="locationError" class="geo-error">{{ locationError }}</p>

      <div v-if="location" class="location-preview">
        <div class="badge-wrapper">
          <span v-if="accuracyLevel" :class="`accuracy-badge accuracy-badge--${accuracyLevel}`">
            Precisão {{ accuracyLevel }}
          </span>
        </div>

        <p v-if="location.label" class="location-address">
          <strong>Endereço:</strong> {{ location.label }}
        </p>
        
        <p class="coords">
          <code>Lat: {{ location.latitude }} | Lng: {{ location.longitude }}</code>
        </p>

        <label class="privacy-option">
          <input type="checkbox" v-model="useApproximateLocation" class="custom-checkbox" />
          <span>Salvar localização aproximada (privacidade)</span>
        </label>

        <div class="map-wrapper">
          <TaskLocationMap :location="displayLocation" />
        </div>

        <p class="location-mode-info">
          Modo exibido: {{ useApproximateLocation ? 'Localização aproximada (~1km)' : 'Localização exata' }}
        </p>
      </div>
    </div>
  </form>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import tasksApi from '../api/tasksApi.js'
import CameraCapture from './CameraCapture.vue'
import TaskLocationMap from './TaskLocationMap.vue'
import { useGeolocation } from '../composables/useGeolocation.js'
import geocodingApi from '../api/geocodingApi.js'
import { classifyAccuracy, roundCoordinate, buildLocationPayload } from '../utils/location.js'

const showCameraCapture = ref(false)
const useApproximateLocation = ref(false)

const props = defineProps({
  editingTask: {
    type: Object,
    default: null,
  },
})

const emit = defineEmits(['add', 'update', 'cancel'])
const newTask = ref('')
const previewUrl = ref(null)
const imgAttachmentKey = ref(null)
const uploading = ref(false)

const {
  loadingLocation,
  locationError,
  location,
  requestCurrentLocation,
  clearLocation,
  setLocationLabel
} = useGeolocation()

const accuracyLevel = computed(() => classifyAccuracy(location.value?.accuracy))

const displayLocation = computed(() => {
  if (!location.value) return null
  if (!useApproximateLocation.value) return location.value

  return {
    ...location.value,
    latitude: roundCoordinate(location.value.latitude),
    longitude: roundCoordinate(location.value.longitude),
  }
})

watch(
  () => props.editingTask,
  (task) => {
    newTask.value = task ? task.title : ''
    if (previewUrl.value) URL.revokeObjectURL(previewUrl.value)
    previewUrl.value = null
    imgAttachmentKey.value = null

    if (task && (task.latitude || task.latitude === 0)) {
      location.value = {
        latitude: task.latitude,
        longitude: task.longitude,
        accuracy: task.accuracy || null,
        label: task.address || task.location_label || '',
        timestamp: task.geolocation_timestamp || Date.now()
      }
    } else {
      clearLocation()
    }
  },
  { immediate: true }
)

async function handleImageChange(event) {
  const file = event.target.files[0]
  if (!file) return
  if (previewUrl.value) URL.revokeObjectURL(previewUrl.value)
  previewUrl.value = URL.createObjectURL(file)
  uploading.value = true
  try {
    const response = await tasksApi.uploadImage(file)
    imgAttachmentKey.value = response.data.attachment_key
  } catch (err) {
    console.error('Erro ao fazer upload da imagem', err)
    previewUrl.value = null
    imgAttachmentKey.value = null
  } finally {
    uploading.value = false
  }
}

async function handleGetLocation() {
  const captured = await requestCurrentLocation()
  if (!captured) return

  if (location.value) {
    location.value.timestamp = Date.now()
  }

  locationError.value = null

  try {
    const address = await geocodingApi.reverse(
      captured.latitude,
      captured.longitude
    )

    if (address?.label) {
      setLocationLabel(address.label)
    } else {
      setLocationLabel(`Lat: ${captured.latitude}, Lng: ${captured.longitude}`)
    }
  } catch (err) {
    console.error('Erro na consulta do endereço:', err)
    setLocationLabel(`Lat: ${captured.latitude}, Lng: ${captured.longitude}`)
  }
}

function handleSubmit() {
  if (!newTask.value.trim()) return

  const payload = {
    title: newTask.value.trim(),
    ...buildLocationPayload(displayLocation.value)
  }

  if (imgAttachmentKey.value) {
    payload.imgAttachmentKey = imgAttachmentKey.value
  }

  if (props.editingTask) {
    emit('update', props.editingTask.id, payload)
  } else {
    emit('add', payload)
  }

  newTask.value = ''
  if (previewUrl.value) URL.revokeObjectURL(previewUrl.value)
  previewUrl.value = null
  imgAttachmentKey.value = null
  useApproximateLocation.value = false
  clearLocation()
}

function handleCancel() {
  newTask.value = ''
  if (previewUrl.value) URL.revokeObjectURL(previewUrl.value)
  previewUrl.value = null
  imgAttachmentKey.value = null
  useApproximateLocation.value = false
  clearLocation()
  emit('cancel')
}

function handleCameraCapture(file) {
  previewUrl.value = URL.createObjectURL(file)
  uploading.value = true
  tasksApi
    .uploadImage(file)
    .then((response) => {
      imgAttachmentKey.value = response.data.attachment_key
    })
    .catch((err) => {
      console.error(err)
      previewUrl.value = null
    })
    .finally(() => {
      uploading.value = false
    })
}
</script>

<style scoped>
.task-form {
  width: 100%;
  max-width: 680px;
  margin: 0 auto 32px auto;
  padding: 0 12px;
  box-sizing: border-box;
  font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.task-row {
  display: flex;
  gap: 10px;
  align-items: center;
  flex-wrap: wrap;
}

.task-input {
  flex: 1 1 240px;
  min-width: 0;
  padding: 14px 16px;
  border: 2px solid #e2e8f0;
  border-radius: 12px;
  font-size: 1rem;
  color: #1e293b;
  background-color: #ffffff;
  outline: none;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.02);
  transition: all 0.2s ease-in-out;
  box-sizing: border-box;
}

.task-input:focus {
  border-color: #3b82f6;
  box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.15);
}

.task-actions-primary {
  display: flex;
  gap: 8px;
  flex-shrink: 0;
}

.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px 18px;
  border-radius: 12px;
  font-size: 0.95rem;
  font-weight: 600;
  border: none;
  cursor: pointer;
  transition: all 0.2s ease-in-out;
  user-select: none;
  box-sizing: border-box;
  white-space: nowrap;
}

.btn-primary {
  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
  color: #ffffff;
  box-shadow: 0 4px 12px rgba(37, 99, 235, 0.2);
}

.btn-primary:hover:not(:disabled) {
  background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%);
  transform: translateY(-1px);
}

.btn-primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-cancel {
  background-color: #f1f5f9;
  color: #64748b;
  border: 1px solid #cbd5e1;
}

.btn-cancel:hover {
  background-color: #e2e8f0;
  color: #334155;
}

.btn-secondary {
  background-color: #f8fafc;
  color: #475569;
  border: 1px solid #e2e8f0;
}

.btn-secondary:hover {
  background-color: #f1f5f9;
  border-color: #cbd5e1;
}

.btn-outline {
  background-color: #ffffff;
  border: 1.5px solid #3b82f6;
  color: #2563eb;
}

.btn-outline:hover:not(.disabled) {
  background-color: #eff6ff;
}

.btn-outline.disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-geo {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  color: #ffffff;
  box-shadow: 0 4px 12px rgba(16, 185, 129, 0.2);
}

.btn-geo:hover:not(:disabled) {
  background: linear-gradient(135deg, #059669 0%, #047857 100%);
  transform: translateY(-1px);
}

.btn-geo:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-danger-link {
  background: transparent;
  color: #ef4444;
  padding: 8px 12px;
  font-size: 0.875rem;
}

.btn-danger-link:hover {
  background-color: #fef2f2;
}

.card-section {
  background-color: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 16px;
  padding: 16px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.03), 0 2px 4px -1px rgba(0, 0, 0, 0.02);
  box-sizing: border-box;
  width: 100%;
}

.image-section,
.location-section {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.image-actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.image-actions .btn {
  flex: 1 1 160px;
}

.image-input {
  display: none;
}

.image-preview-wrapper {
  display: flex;
  justify-content: flex-start;
}

.image-preview {
  width: 80px;
  height: 80px;
  object-fit: cover;
  border-radius: 12px;
  border: 2px solid #e2e8f0;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.camera-container {
  margin-top: 8px;
  border-radius: 12px;
  overflow: hidden;
  width: 100%;
}

.location-actions {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.location-actions .btn-geo {
  flex: 1 1 180px;
}

.location-preview {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding-top: 12px;
  border-top: 1px solid #f1f5f9;
}

.location-address {
  margin: 0;
  color: #334155;
  font-size: 0.95rem;
  word-break: break-word;
}

.coords {
  margin: 0;
}

.coords code {
  display: inline-block;
  background-color: #f1f5f9;
  color: #64748b;
  padding: 4px 8px;
  border-radius: 6px;
  font-size: 0.8rem;
  word-break: break-all;
}

.geo-error {
  color: #dc2626;
  background-color: #fef2f2;
  border: 1px solid #fecaca;
  padding: 10px 12px;
  border-radius: 8px;
  font-size: 0.875rem;
  margin: 0;
  word-break: break-word;
}

.badge-wrapper {
  display: flex;
}

.accuracy-badge {
  display: inline-flex;
  align-items: center;
  font-size: 0.75rem;
  font-weight: 700;
  padding: 4px 10px;
  border-radius: 20px;
  text-transform: uppercase;
  letter-spacing: 0.03em;
}

.accuracy-badge--boa {
  background-color: #dcfce7;
  color: #15803d;
}

.accuracy-badge--moderada {
  background-color: #fef9c3;
  color: #a16207;
}

.accuracy-badge--baixa {
  background-color: #fee2e2;
  color: #b91c1c;
}

.privacy-option {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  font-size: 0.875rem;
  color: #475569;
  cursor: pointer;
  user-select: none;
  line-height: 1.3;
}

.custom-checkbox {
  width: 18px;
  height: 18px;
  margin-top: 1px;
  flex-shrink: 0;
  accent-color: #3b82f6;
  cursor: pointer;
}

.map-wrapper {
  width: 100%;
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid #e2e8f0;
}

.location-mode-info {
  font-size: 0.8rem;
  color: #64748b;
  margin: 0;
}

@media (max-width: 640px) {
  .task-form {
    padding: 0 8px;
  }

  .task-row {
    flex-direction: column;
    align-items: stretch;
  }

  .task-actions-primary {
    width: 100%;
  }

  .task-actions-primary .btn {
    flex: 1;
  }

  .image-actions .btn {
    flex: 1 1 100%;
  }

  .location-actions {
    flex-direction: column;
    align-items: stretch;
  }

  .location-actions .btn-geo,
  .location-actions .btn-danger-link {
    width: 100%;
  }
}

@media (max-width: 380px) {
  .card-section {
    padding: 12px;
  }

  .btn {
    padding: 10px 12px;
    font-size: 0.875rem;
  }
}
</style>