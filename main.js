import { createApp } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import App from './App.vue'
import GeneratorView from './views/GeneratorView.vue'
import LibraryView from './views/LibraryView.vue'
import ExportView from './views/ExportView.vue'
import './style.css'

const routes = [
  { path: '/', component: GeneratorView },
  { path: '/library', component: LibraryView },
  { path: '/export', component: ExportView }
  
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

createApp(App).use(router).mount('#app')
