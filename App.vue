<template>
  <div class="app" :class="{ 'dark-mode': darkMode }">
    <header class="app-header">
      <div class="header-content">
        <h1>🎨 Генератор цветовых палитр</h1>
      </div>
      <nav class="nav">
        <router-link to="/" :class="{ active: $route.path === '/' }">
          <span class="icon">🎯</span> Генератор
        </router-link>
        <router-link to="/library" :class="{ active: $route.path === '/library' }">
          <span class="icon">📚</span> Библиотека
        </router-link>
        <router-link to="/export" :class="{ active: $route.path === '/export' }">
          <span class="icon">💾</span> Экспорт
        </router-link>
      </nav>
    </header>

    <main class="app-main">
      <router-view />
    </main>

    <footer class="app-footer">
      <p>Генератор цветовых палитр © 2024</p>
    </footer>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'

const darkMode = ref(localStorage.getItem('darkMode') === 'true')

watch(darkMode, (newVal) => {
  localStorage.setItem('darkMode', newVal)
})
</script>

<style scoped>
.app {
  min-height: 100vh;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  display: flex;
  flex-direction: column;
  transition: all 0.3s ease;
}

.app.dark-mode {
  background: linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%);
  color: #e0e0e0;
}

.app-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 20px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  max-width: 1400px;
  margin: 0 auto;
  margin-bottom: 15px;
}

.header-content h1 {
  font-size: 28px;
  margin: 0;
  font-weight: 700;
}

.theme-toggle {
  background: rgba(255, 255, 255, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.3);
  color: white;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  cursor: pointer;
  font-size: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s;
}

.theme-toggle:hover {
  background: rgba(255, 255, 255, 0.3);
}

.nav {
  display: flex;
  gap: 15px;
  justify-content: center;
  flex-wrap: wrap;
  max-width: 1400px;
  margin: 0 auto;
}

.nav a {
  color: white;
  text-decoration: none;
  padding: 10px 20px;
  border-radius: 6px;
  transition: all 0.3s;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 8px;
  position: relative;
}

.nav a:hover {
  background: rgba(255, 255, 255, 0.2);
  transform: translateY(-2px);
}

.nav a.active {
  background: rgba(255, 255, 255, 0.3);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
}

.icon {
  font-size: 18px;
}

.app-main {
  flex: 1;
  max-width: 1400px;
  width: 100%;
  margin: 0 auto;
  padding: 30px 20px;
}

.app-footer {
  background: rgba(0, 0, 0, 0.1);
  text-align: center;
  padding: 20px;
  color: #666;
  margin-top: auto;
}

.app.dark-mode .app-footer {
  background: rgba(0, 0, 0, 0.3);
  color: #aaa;
}

@media (max-width: 768px) {
  .header-content {
    flex-direction: column;
    gap: 15px;
  }

  .header-content h1 {
    font-size: 22px;
  }

  .nav {
    gap: 8px;
  }

  .nav a {
    padding: 8px 12px;
    font-size: 13px;
  }

  .icon {
    font-size: 16px;
  }
}
</style>
