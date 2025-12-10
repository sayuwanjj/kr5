<template>
  <div class="library-page">
    <header class="page-header">
      <div class="header-content">
        <h1>📚 Библиотека палитр</h1>
        <p class="subtitle">Управляй своей коллекцией цветовых палитр</p>
      </div>
      <router-link to="/" class="btn-back">
        ← Вернуться на главную
      </router-link>
    </header>

    <main class="page-main">
      <PaletteLibrary :current-colors="[]" />
    </main>

    <footer class="page-footer">
      <p>&copy; 2025 Color Palette Generator. Все права защищены.</p>
    </footer>
  </div>
</template>

<script setup>
import PaletteLibrary from '../src/components/PaletteLibrary.vue'
</script>

<style scoped>
.library-page {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
}

.page-header {
  background: white;
  padding: 40px 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  margin-bottom: 40px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
}

.header-content {
  flex: 1;
}

.page-header h1 {
  margin: 0 0 8px 0;
  font-size: 32px;
  color: #1f2937;
}

.subtitle {
  margin: 0;
  font-size: 16px;
  color: #6b7280;
}

.btn-back {
  padding: 10px 20px;
  background: #667eea;
  color: white;
  text-decoration: none;
  border-radius: 6px;
  font-weight: 600;
  transition: all 0.2s;
  white-space: nowrap;
  border: none;
  cursor: pointer;
}

.btn-back:hover {
  background: #5568d3;
  transform: translateX(-4px);
}

.page-main {
  flex: 1;
  max-width: 1400px;
  width: 100%;
  margin: 0 auto;
  padding: 0 20px 40px;
}

.page-footer {
  background: white;
  padding: 20px;
  text-align: center;
  border-top: 1px solid #e5e7eb;
  margin-top: auto;
}

.page-footer p {
  margin: 0;
  color: #9ca3af;
  font-size: 14px;
}

@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    align-items: flex-start;
    padding: 24px 16px;
  }

  .btn-back {
    width: 100%;
    text-align: center;
  }

  .page-header h1 {
    font-size: 24px;
  }

  .page-main {
    padding: 0 16px 24px;
  }
}
</style>
