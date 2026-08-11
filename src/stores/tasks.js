import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import tasksApi from '../api/tasksApi.js'

export const useTasksStore = defineStore('tasks', () => {
  const tasks = ref([])
  const loading = ref(false)
  const error = ref(null)
  
  // Estado para o texto do filtro
  const filterText = ref('')

  // Computed que filtra as tarefas pelo título
  const filteredTasks = computed(() => {
    return tasks.value.filter((t) =>
      t.title.toLowerCase().includes(filterText.value.toLowerCase())
    )
  })

  // Computeds pendentes e concluídas baseadas na lista filtrada
  const pendingTasks = computed(() => filteredTasks.value.filter((t) => !t.done))
  const completedTasks = computed(() => filteredTasks.value.filter((t) => t.done))

  async function fetchTasks() {
    loading.value = true
    error.value = null
    try {
      const response = await tasksApi.getAll()
      tasks.value = response.data
    } catch (err) {
      error.value = 'Erro ao carregar tarefas.'
      console.error(err)
    } finally {
      loading.value = false
    }
  }

  async function addTask(payload) {
    if (!payload.title?.trim()) return
    error.value = null
    try {
      const response = await tasksApi.create(payload)
      tasks.value.push(response.data)
    } catch (err) {
      error.value = 'Erro ao adicionar tarefa.'
      console.error(err)
    }
  }

  async function toggleTask(id) {
    const task = tasks.value.find((t) => t.id === id)
    if (!task) return
    error.value = null
    try {
      const response = await tasksApi.update(id, { done: !task.done })
      const index = tasks.value.findIndex((t) => t.id === id)
      if (index !== -1) tasks.value[index] = response.data
    } catch (err) {
      error.value = 'Erro ao atualizar tarefa.'
      console.error(err)
    }
  }

  async function removeTask(id) {
    error.value = null
    try {
      await tasksApi.remove(id)
      tasks.value = tasks.value.filter((t) => t.id !== id)
    } catch (err) {
      error.value = 'Erro ao remover tarefa.'
      console.error(err)
    }
  }

  async function updateTask(id, title, imgAttachmentKey, removeImage = false) {
    if (title !== undefined && !title.trim()) return
    error.value = null

    const payload = {}
    if (title !== undefined) payload.title = title.trim()

    if (removeImage) {
      payload.img_attachment_key = null
    } 
    else if (imgAttachmentKey) {
      payload.img_attachment_key = imgAttachmentKey
    }

    try {
      const response = await tasksApi.update(id, payload)
      const index = tasks.value.findIndex((t) => t.id === id)
      if (index !== -1) tasks.value[index] = response.data
    } catch (err) {
      error.value = 'Erro ao editar tarefa.'
      console.error(err)
    }
  }

  return {
    tasks,
    loading,
    error,
    filterText,
    filteredTasks,
    pendingTasks,
    completedTasks,
    fetchTasks,
    addTask,
    toggleTask,
    removeTask,
    updateTask,
  }
})