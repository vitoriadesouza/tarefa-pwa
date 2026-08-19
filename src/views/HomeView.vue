<template>
  <div>
    <p v-if="store.error" class="error-message">{{ store.error }}</p>

    <TaskForm
      :editing-task="editingTask"
      :location="location"
      :loading-location="loadingLocation"
      :location-error="locationError"
      @add="handleAdd"
      @update="handleUpdate"
      @cancel="handleCancel"
      @request-location="handleRequestLocation"
      @clear-location="handleClearLocation"
    />

    <div class="search-container">
      <input
        v-model="store.filterText"
        type="text"
        placeholder="Buscar tarefa por título..."
        class="search-input"
      />
    </div>

    <p v-if="store.loading" class="loading-message">Carregando tarefas...</p>

    <template v-else>
      <section v-if="pendingTasksList.length > 0">
        <h2 class="section-title">Pendentes ({{ pendingTasksList.length }})</h2>
        <TaskItem
          v-for="task in pendingTasksList"
          :key="task.id"
          :task="task"
          @toggle="handleToggle"
          @remove="handleRemove"
          @edit="handleEdit"
        />
      </section>

      <section v-if="completedTasksList.length > 0">
        <h2 class="section-title">Concluídas ({{ completedTasksList.length }})</h2>
        <TaskItem
          v-for="task in completedTasksList"
          :key="task.id"
          :task="task"
          @toggle="handleToggle"
          @remove="handleRemove"
          @edit="handleEdit"
        />
      </section>

      <p v-if="allTasksList.length === 0" class="empty-message">
        Nenhuma tarefa cadastrada. Adicione uma acima.
      </p>
      <p v-else-if="filteredTasksList.length === 0" class="empty-message">
        Nenhuma tarefa encontrada para "{{ store.filterText }}".
      </p>
    </template>

    <InstallButton />
  </div>
</template>

<script setup>
import { onMounted, ref, computed } from 'vue'
import TaskForm from '../components/TaskForm.vue'
import TaskItem from '../components/TaskItem.vue'
import InstallButton from '../components/InstallButton.vue'
import { useTasksStore } from '../stores/tasks.js'
import { useGeolocation } from '../composables/useGeolocation.js'

const store = useTasksStore()
const editingTask = ref(null)

const {
  location,
  loadingLocation,
  locationError,
  requestCurrentLocation,
  clearLocation,
  setLocation,
} = useGeolocation()

const filteredTasksList = computed(() => store.filteredTasks || [])
const allTasksList = computed(() => store.tasks || [])

const pendingTasksList = computed(() =>
  filteredTasksList.value.filter((t) => !t.done)
)
const completedTasksList = computed(() =>
  filteredTasksList.value.filter((t) => t.done)
)

onMounted(() => {
  store.fetchTasks()
})

function handleRequestLocation() {
  requestCurrentLocation()
}

function handleClearLocation() {
  clearLocation()
}

function handleAdd(payload) {
  store.addTask(payload)
  clearLocation()
}

function handleUpdate(id, payload) {
  store.updateTask(id, payload)
  editingTask.value = null
  clearLocation()
}

function handleCancel() {
  editingTask.value = null
  clearLocation()
}

function handleEdit(task) {
  editingTask.value = task

  if (task.latitude && task.longitude) {
    setLocation({
      latitude: task.latitude,
      longitude: task.longitude,
      accuracy: task.geolocation_accuracy ?? null,
      timestamp: task.geolocation_timestamp ?? null,
      label: task.location_label ?? null,
    })
  } else {
    clearLocation()
  }
}

function handleToggle(id) {
  store.toggleTask(id)
}

function handleRemove(id) {
  if (editingTask.value?.id === id) {
    editingTask.value = null
    clearLocation()
  }
  store.removeTask(id)
}
</script>

<style scoped>
.search-container {
  margin: 16px 0;
}

.search-input {
  width: 100%;
  padding: 10px 12px;
  font-size: 0.95rem;
  border: 1px solid #ccc;
  border-radius: 6px;
  box-sizing: border-box;
  outline: none;
  transition: border-color 0.2s;
}

.search-input:focus {
  border-color: #42b983;
}

.section-title {
  font-size: 1rem;
  color: #666;
  margin-bottom: 12px;
  margin-top: 20px;
}

.empty-message {
  text-align: center;
  color: #999;
  margin-top: 40px;
  font-size: 0.95rem;
}

.error-message {
  color: #c0392b;
  background-color: #fdecea;
  border: 1px solid #e74c3c;
  border-radius: 6px;
  padding: 10px 14px;
  margin-bottom: 12px;
  font-size: 0.9rem;
}

.loading-message {
  color: #666;
  font-size: 0.9rem;
  padding: 8px 0;
}
</style>