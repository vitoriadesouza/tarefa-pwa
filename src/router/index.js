import { createRouter, createWebHistory } from 'vue-router';
import HomeView from '../views/HomeView.vue';
import AboutView from '../views/AboutView.vue';
import LoginView from '../views/LoginView.vue';
import RegisterView from '../views/RegisterView.vue';
import { useAuthStore } from '../stores/auth';

const routes = [
  {
    path: '/',
    name: 'home',
    component: HomeView,
    meta: { requiresAuth: true },
  },
  {
    path: '/about',
    name: 'about',
    component: AboutView,
  },
  {
    path: '/login',
    name: 'login',
    component: LoginView,
  },
  {
    path: '/register',
    name: 'register',
    component: RegisterView,
  },
  {
    path: '/records',
    name: 'records',
    component: () => import('../views/RecordsView.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/records/new/edit',
    name: 'record-create-legacy',
    component: () => import('../views/RecordFormView.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/records/new',
    name: 'record-create',
    component: () => import('../views/RecordFormView.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/records/:id/edit',
    name: 'record-edit',
    component: () => import('../views/RecordFormView.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/records/:id',
    name: 'record-detail',
    component: () => import('../views/RecordDetailView.vue'),
    meta: { requiresAuth: true },
  },
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
});

router.beforeEach((to) => {
  const authStore = useAuthStore();
  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    return { name: 'login' };
  }
});

export default router;