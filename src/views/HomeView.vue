<template>
  <div>
    <p v-if="store.error" class="error-message">{{ store.error }}</p>

    <TaskForm
      :editing-task="editingTask"
      @add="handleAdd"
      @update="handleUpdate"
      @cancel="handleCancel"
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

const store = useTasksStore()
const editingTask = ref(null)

// Garante arrays vazios [] como fallback caso a store retorne undefined
const pendingTasksList = computed(() => store.pendingTasks || [])
const completedTasksList = computed(() => store.completedTasks || [])
const filteredTasksList = computed(() => store.filteredTasks || [])
const allTasksList = computed(() => store.tasks || [])

onMounted(() => {
  store.fetchTasks()
})

function handleAdd(payload) {
  store.addTask(payload)
}

function handleUpdate(id, payload) {
  store.updateTask(id, payload)
  editingTask.value = null
}

function handleCancel() {
  editingTask.value = null
}

function handleEdit(task) {
  editingTask.value = task
}

function handleToggle(id) {
  store.toggleTask(id)
}

function handleRemove(id) {
  if (editingTask.value?.id === id) editingTask.value = null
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