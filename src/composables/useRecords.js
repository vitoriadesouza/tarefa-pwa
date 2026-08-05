import { ref, computed } from 'vue';

// Estado global compartilhado entre componentes
const records = ref([]);

// Nome da chave para LocalStorage
const STORAGE_KEY = 'records';

function loadFromStorage() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      records.value = JSON.parse(stored);
    }
  } catch (error) {
    console.error('Erro ao carregar do localStorage:', error);
    records.value = [];
  }
}

function saveToStorage() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records.value));
  } catch (error) {
    console.error('Erro ao salvar no localStorage:', error);
  }
}

// Carrega dados ao importar o composable
loadFromStorage();

export function useRecords() {
  const totalRecords = computed(() => records.value.length);
  
  const totalDuration = computed(() => {
    return records.value.reduce((sum, r) => sum + (Number(r.duration) || 0), 0);
  });

  function addRecord(record) {
    const newRecord = {
      id: Date.now(),
      title: record.title || '',
      duration: Number(record.duration) || 0,
      completed: Boolean(record.completed),
      notes: record.notes || '',
      createdAt: new Date().toISOString(),
    };
    records.value.unshift(newRecord); // Adiciona no início
    saveToStorage();
    return newRecord;
  }

  function getRecord(id) {
    if (!id) return null;
    return records.value.find((r) => String(r.id) === String(id));
  }

  function updateRecord(id, updates) {
    const index = records.value.findIndex((r) => String(r.id) === String(id));
    if (index !== -1) {
      records.value[index] = {
        ...records.value[index],
        ...updates,
        duration: updates.duration !== undefined ? Number(updates.duration) : records.value[index].duration,
        updatedAt: new Date().toISOString(),
      };
      saveToStorage();
      return records.value[index];
    }
    return null;
  }

  function deleteRecord(id) {
    records.value = records.value.filter((r) => String(r.id) !== String(id));
    saveToStorage();
  }

  return {
    // Estado
    records,

    // Computed
    totalRecords,
    totalDuration,

    // Métodos
    addRecord,
    getRecord,
    updateRecord,
    deleteRecord,
  };
}