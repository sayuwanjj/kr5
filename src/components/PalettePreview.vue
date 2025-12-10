<template>
  <div class="preview card">
    <div class="preview-header">
      <h2>👁️ Предпросмотр</h2>
      <div class="preview-actions">
        <button 
          @click="toggleTheme" 
          class="theme-toggle"
          :title="`Переключить на ${isDarkMode ? 'светлый' : 'тёмный'} фон`"
        >
          {{ isDarkMode ? '☀️ Светлый' : '🌙 Тёмный' }}
        </button>
      </div>
    </div>

    <div class="preview-container" :class="{ dark: isDarkMode }">
      <!-- Стили кнопок -->
      <section class="preview-section">
        <h3>Стили кнопок</h3>
        <div class="buttons-grid">
          <button 
            v-for="(color, index) in colors.slice(0, 3)" 
            :key="`btn-${index}`"
            class="preview-button"
            :style="{ backgroundColor: color, color: getTextColor(color) }"
          >
            {{ format === 'HEX' ? color : hexToRgb(color) }}
          </button>
        </div>
      </section>

      <div class="divider"></div>

      <!-- Дизайн карточек -->
      <section class="preview-section">
        <h3>Дизайн карточек</h3>
        <div class="cards-grid">
          <div 
            v-for="(color, index) in colors.slice(0, 3)" 
            :key="`card-${index}`"
            class="preview-card"
            :style="{ borderLeftColor: color, backgroundColor: addAlpha(color, 0.05) }"
          >
            <div class="card-header" :style="{ backgroundColor: color, color: getTextColor(color) }">
              <h4>Цвет {{ index + 1 }}</h4>
              <span class="color-value">{{ format === 'HEX' ? color : hexToRgb(color) }}</span>
            </div>
            <div class="card-body">
              <p>Пример содержимого, демонстрирующего цвета палитры в макете карточки.</p>
              <button class="card-button" :style="{ 
                backgroundColor: color, 
                color: getTextColor(color) 
              }">
                Действие
              </button>
            </div>
          </div>
        </div>
      </section>

      <div class="divider"></div>

      <!-- Контрастность текста -->
      <section class="preview-section">
        <h3>Контрастность текста</h3>
        <div class="contrast-demo">
          <div 
            v-for="(color, index) in colors.slice(0, 2)" 
            :key="`contrast-${index}`"
            class="contrast-box"
            :style="{ backgroundColor: color }"
          >
            <p class="white-text">Белый текст</p>
            <p class="black-text">Чёрный текст</p>
            <div class="contrast-info">
              <span class="contrast-label">Цвет:</span>
              <span class="color-value">{{ format === 'HEX' ? color : hexToRgb(color) }}</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { hexToRgb } from '../utils/colorHelpers.js'

const props = defineProps({
  colors: {
    type: Array,
    default: () => [],
  },
  format: {
    type: String,
    default: 'HEX',
  },
})

const isDarkMode = ref(false)

const toggleTheme = () => {
  isDarkMode.value = !isDarkMode.value
}

const addAlpha = (hex, alpha) => {
  const rgb = hexToRgb(hex)
  return `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${alpha})`
}

const getLuminance = (hex) => {
  const rgb = hexToRgb(hex)
  const [r, g, b] = [rgb.r, rgb.g, rgb.b].map((x) => {
    x = x / 255
    return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4)
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

const getTextColor = (bgColor) => {
  const luminance = getLuminance(bgColor)
  return luminance > 0.5 ? '#000000' : '#FFFFFF'
}
</script>

<style scoped>
.preview {
  margin-bottom: 20px;
}

.preview-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 16px;
  border-bottom: 2px solid var(--gray-200);
}

.preview-header h2 {
  margin: 0;
  font-size: 22px;
}

.preview-actions {
  display: flex;
  gap: 10px;
}

.theme-toggle {
  padding: 8px 16px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 6px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
  white-space: nowrap;
  font-size: 14px;
}

.theme-toggle:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 16px rgba(102, 126, 234, 0.3);
}

.preview-container {
  padding: 20px;
  border-radius: 8px;
  background: #ffffff;
  transition: background-color 0.3s;
}

.preview-container.dark {
  background: #1a1a1a;
  color: #e0e0e0;
}

.preview-section {
  margin-bottom: 24px;
}

.preview-section h3 {
  font-size: 16px;
  font-weight: 600;
  margin: 0 0 16px 0;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: var(--gray-700);
}

.preview-container.dark .preview-section h3 {
  color: #aaa;
}

.buttons-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
  gap: 12px;
}

.preview-button {
  padding: 12px 20px;
  border: none;
  border-radius: 6px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  font-size: 13px;
  font-family: 'Courier New', monospace;
  text-align: center;
}

.preview-button:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.2);
}

.cards-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 16px;
}

.preview-card {
  border-left: 6px solid;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  transition: all 0.3s;
  background: white;
}

.preview-container.dark .preview-card {
  background: #2a2a2a;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
}

.preview-card:hover {
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.15);
  transform: translateY(-6px);
}

.preview-container.dark .preview-card:hover {
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.4);
}

.card-header {
  padding: 14px 16px;
  font-weight: 600;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-header h4 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
}

.color-value {
  font-size: 11px;
  font-family: 'Courier New', monospace;
  opacity: 0.9;
}

.card-body {
  padding: 16px;
}

.card-body p {
  margin: 0 0 12px 0;
  font-size: 13px;
  color: var(--gray-600);
}

.preview-container.dark .card-body p {
  color: #aaa;
}

.card-button {
  padding: 8px 16px;
  border: none;
  border-radius: 4px;
  font-weight: 600;
  cursor: pointer;
  font-size: 12px;
  transition: all 0.2s;
}

.card-button:hover {
  opacity: 0.9;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
}

.contrast-demo {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 16px;
}

.contrast-box {
  padding: 20px;
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.white-text {
  color: #ffffff;
  margin: 0;
  font-weight: 600;
  font-size: 15px;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
}

.black-text {
  color: #000000;
  margin: 0;
  font-weight: 600;
  font-size: 15px;
}

.contrast-info {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px solid rgba(255, 255, 255, 0.2);
}

.contrast-label {
  font-size: 12px;
  font-weight: 600;
  opacity: 0.8;
}

.contrast-box .color-value {
  font-size: 12px;
  font-family: 'Courier New', monospace;
  font-weight: 700;
}

.divider {
  height: 1px;
  background: var(--gray-300);
  margin: 20px 0;
}

.preview-container.dark .divider {
  background: #444;
}

@media (max-width: 768px) {
  .preview-header {
    flex-direction: column;
    gap: 12px;
    align-items: flex-start;
  }

  .theme-toggle {
    width: 100%;
  }

  .buttons-grid {
    grid-template-columns: 1fr;
  }

  .cards-grid {
    grid-template-columns: 1fr;
  }

  .contrast-demo {
    grid-template-columns: 1fr;
  }
}
</style>