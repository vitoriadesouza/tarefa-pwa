<script setup>
import { useRouter, useRoute } from 'vue-router';

const router = useRouter();
const route = useRoute();

const props = defineProps({
  title: { type: String, default: '' },
});

const showBack = route.name !== 'home';

function goBack() {
  if (window.history.length > 1) {
    router.back();
  } else {
    router.push({ name: 'home' });
  }
}
</script>

<template>
  <header class="app-header">
    <button v-if="showBack" class="back-btn" @click="goBack">← Voltar</button>
    <h1 class="header-title">{{ title || route.meta.title }}</h1>
  </header>
</template>

<style scoped>
.app-header {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  display: flex;
  align-items: center;
  gap: 8px;
  background: #0b5cff;
  color: #fff;
  padding: 12px 16px;
  z-index: 100;
}

.back-btn {
  background: none;
  border: none;
  color: #fff;
  font-size: 1rem;
  cursor: pointer;
  padding: 8px;
  min-height: 44px;
}

.header-title {
  font-size: 1.125rem;
  font-weight: 600;
}
</style>