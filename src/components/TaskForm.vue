<script setup>
import { ref, watch } from 'vue'
import CameraCapture from './CameraCapture.vue'

const props = defineProps({
  editingTask: {
    type: Object,
    default: null
  }
})

// Define os eventos exatamente como a HomeView espera
const emit = defineEmits(['add', 'update', 'cancel'])

const newTask = ref('')
const selectedFile = ref(null)
const previewUrl = ref(null)
const imgAttachmentKey = ref(null)

// Atividade 2: Flag para remoção de imagem
const removeImage = ref(false)

// Atividade 3: Validação de 5 MB
const uploadError = ref(null)
const MAX_SIZE_MB = 5

// Preenche os dados do formulário quando clica em Editar
watch(() => props.editingTask, (task) => {
  uploadError.value = null
  removeImage.value = false
  previewUrl.value = null
  selectedFile.value = null
  imgAttachmentKey.value = null

  if (task) {
    newTask.value = task.title || task.name || ''
  } else {
    newTask.value = ''
  }
}, { immediate: true })

// Seleção de arquivo
const handleImageChange = (event) => {
  uploadError.value = null
  const file = event.target.files[0]
  if (!file) return

  if (file.size > MAX_SIZE_MB * 1024 * 1024) {
    uploadError.value = `O arquivo excede o limite de ${MAX_SIZE_MB} MB.`
    event.target.value = ''
    selectedFile.value = null
    previewUrl.value = null
    return
  }

  selectedFile.value = file
  previewUrl.value = URL.createObjectURL(file)
  removeImage.value = false
}

// Foto da Câmera
const handleCameraPhoto = (file) => {
  uploadError.value = null
  if (!file) return

  if (file.size > MAX_SIZE_MB * 1024 * 1024) {
    uploadError.value = `A foto capturada excede o limite de ${MAX_SIZE_MB} MB.`
    return
  }

  selectedFile.value = file
  previewUrl.value = URL.createObjectURL(file)
  removeImage.value = false
}

// Botão "Remover Imagem" (Atividade 2)
const handleRemoveImage = () => {
  removeImage.value = true
  previewUrl.value = null
  selectedFile.value = null
  uploadError.value = null
}

const handleSubmit = async () => {
  if (!newTask.value.trim()) return

  if (props.editingTask) {
    // EDITAR TAREFA
    // Envia o ID e um OBJETO (payload) para bater exatamente com o handleUpdate da HomeView!
    emit('update', props.editingTask.id, {
      title: newTask.value.trim(),
      imgAttachmentKey: imgAttachmentKey.value,
      removeImage: removeImage.value
    })
  } else {
    // ADICIONAR TAREFA
    emit('add', {
      title: newTask.value.trim(),
      img_attachment_key: imgAttachmentKey.value
    })

    // Limpa os campos
    newTask.value = ''
    selectedFile.value = null
    previewUrl.value = null
    imgAttachmentKey.value = null
  }
}
</script>

<template>
  <form @submit.prevent="handleSubmit" class="task-form">
    <div class="input-row">
      <input 
        v-model="newTask" 
        type="text" 
        :placeholder="editingTask ? 'Editar nome da tarefa...' : 'Nova tarefa...'" 
        class="task-input"
      />
      <button type="submit" class="btn-primary">
        {{ editingTask ? 'Salvar' : 'Adicionar' }}
      </button>
      <button v-if="editingTask" type="button" @click="emit('cancel')" class="btn-cancel">
        Cancelar
      </button>
    </div>

    <div class="image-section">
      <div v-if="editingTask?.img_url && !removeImage && !previewUrl" class="image-box">
        <p class="box-label">Imagem atual:</p>
        <img :src="editingTask.img_url" alt="Imagem da tarefa" class="task-img" />
        <button type="button" @click="handleRemoveImage" class="btn-danger">
          Remover imagem
        </button>
      </div>

      <div v-if="previewUrl" class="image-box">
        <p class="box-label">Nova imagem selecionada:</p>
        <img :src="previewUrl" alt="Pré-visualização" class="task-img" />
      </div>

      <div class="attach-controls">
        <div class="control-item">
          <label class="control-label">Escolher do dispositivo:</label>
          <input 
            type="file" 
            @change="handleImageChange" 
            accept="image/png, image/jpeg" 
            class="file-input"
          />
        </div>

        <div class="control-item">
          <label class="control-label">Ou tirar foto:</label>
          <CameraCapture @photo-captured="handleCameraPhoto" />
        </div>
      </div>

      <p v-if="uploadError" class="upload-error">
        {{ uploadError }}
      </p>
    </div>
  </form>
</template>

<style scoped>
.task-form {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  width: 100%;
  margin: 0 auto 1.5rem auto;
  padding: 1.25rem;
  background-color: #ffffff;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  box-sizing: border-box;
}

.input-row {
  display: flex;
  gap: 0.75rem;
  width: 100%;
}

.task-input {
  flex: 1;
  padding: 0.65rem 0.85rem;
  font-size: 1rem;
  border: 1px solid #ccc;
  border-radius: 6px;
  outline: none;
}

.task-input:focus {
  border-color: #42b983;
}

.btn-primary {
  padding: 0.65rem 1.25rem;
  background-color: #42b983;
  color: #ffffff;
  border: none;
  border-radius: 6px;
  font-weight: 600;
  font-size: 0.95rem;
  cursor: pointer;
  white-space: nowrap;
}

.btn-primary:hover {
  background-color: #3aa876;
}

.btn-cancel {
  padding: 0.65rem 1rem;
  background-color: #9e9e9e;
  color: #ffffff;
  border: none;
  border-radius: 6px;
  font-weight: 600;
  cursor: pointer;
}

.image-section {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding-top: 0.5rem;
  border-top: 1px solid #f0f0f0;
}

.attach-controls {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding: 1rem;
  background-color: #f9f9f9;
  border: 1px dashed #cccccc;
  border-radius: 6px;
}

.control-item {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.control-label {
  font-size: 0.85rem;
  font-weight: 600;
  color: #555;
}

.image-box {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.5rem;
}

.box-label {
  font-size: 0.85rem;
  font-weight: 600;
  color: #666;
  margin: 0;
}

.task-img {
  max-width: 100%;
  max-height: 200px;
  border-radius: 6px;
  object-fit: contain;
  border: 1px solid #ddd;
}

.btn-danger {
  padding: 0.4rem 0.85rem;
  background-color: #e53935;
  color: white;
  border: none;
  border-radius: 4px;
  font-size: 0.85rem;
  cursor: pointer;
}

.btn-danger:hover {
  background-color: #c62828;
}

.upload-error {
  color: #d32f2f;
  font-size: 0.875rem;
  font-weight: 600;
  margin: 0;
}
</style>