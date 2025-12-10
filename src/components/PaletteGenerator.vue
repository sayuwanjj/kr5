<template>
  <div class="generator card">
    <h2>🎨 Генератор палитры</h2>


    <div class="controls-grid">
      <div class="form-group">
        <label>Тип палитры</label>
        <select v-model="paletteType">
          <option value="harmonic">🌈 Гармоничная</option>
          <option value="analogous">↔️ Аналогичная</option>
          <option value="monochromatic">⚪ Монохроматичная</option>
          <option value="triad">▲ Триада</option>
          <option value="complementary">⚔️ Комплементарная</option>
          <option value="mood">💭 По настроению</option>
        </select>
      </div>


      <div v-if="paletteType === 'mood'" class="form-group">
        <label>Выберите настроение</label>
        <select v-model="mood">
          <option value="calm">😌 Спокойная</option>
          <option value="energetic">⚡ Энергичная</option>
          <option value="professional">💼 Профессиональная</option>
          <option value="creative">🎭 Творческая</option>
          <option value="warm">🔥 Теплая</option>
        </select>
      </div>


      <div v-else class="form-group">
        <label>Базовый цвет</label>
        <input v-model="baseColor" type="color" />
      </div>


      <div class="form-group">
        <label>Количество цветов</label>
        <div class="button-group">
          <button
            v-for="count in [3, 5, 7]"
            :key="count"
            @click="changeColorCount(count)"
            :class="{ active: colorCount === count }"
            class="count-btn"
          >
            {{ count }}
          </button>
        </div>
      </div>


      <div class="form-group">
        <label>Формат</label>
        <div class="button-group">
          <button
            v-for="fmt in ['hex', 'rgb']"
            :key="fmt"
            @click="handleFormatChange(fmt)"
            :class="{ active: format === fmt }"
            class="format-btn"
          >
            {{ fmt.toUpperCase() }}
          </button>
        </div>
      </div>


      <div class="form-group">
        <button @click="handleGenerateClick" class="generate-btn">
          🎲 Генерировать новую
        </button>
      </div>
    </div>


    <div class="divider"></div>


    <div class="palette-display">
      <div class="palette-label">Текущая палитра (даблкликните на цвет чтобы закрепить)</div>
      <div class="palette-strip">
        <div
          v-for="(color, index) in colors"
          :key="index"
          :style="{ backgroundColor: color }"
          class="color-swatch"
          :class="{ pinned: isPinnedColor(index) }"
          :title="isPinnedColor(index) ? `Закреплено: ${displayColor(color)}` : `Нажмите для закрепления: ${displayColor(color)}`"
          @dblclick.stop="togglePinColor(index)"
          @click="copyColor(color)"
        >
          <div class="color-value">{{ displayColor(color) }}</div>
          <div v-if="isPinnedColor(index)" class="pin-marker">📌</div>
        </div>
      </div>
    </div>


    <div class="palette-actions">
      <button @click="savePalette" class="save-btn">💾 Сохранить палитру</button>
      <input
        v-model="paletteName"
        type="text"
        placeholder="Название палитры (опционально)"
        class="palette-name-input"
      />
    </div>


    <div v-if="notification" class="toast">
      {{ notification }}
    </div>
  </div>
</template>


<script setup>
import { ref, onMounted } from 'vue'
import { useColorGenerator } from '../composables/useColorGenerator.js'
import { storageManager } from '../utils/storageManager.js'


const emit = defineEmits(['palette-updated'])


const {
  colors,
  colorCount,
  format,
  paletteType,
  baseColor,
  mood,
  generatePalette: _generatePalette,
  changeColorCount: _changeColorCount,
  initPalette,
} = useColorGenerator()


const notification = ref('')
const paletteName = ref('')
const pinnedColorsInPalette = ref(new Set())


const emitUpdate = () => {
  emit('palette-updated', {
    colors: colors.value,
    paletteType: paletteType.value,
    format: format.value,
  })
}


const hexToRgb = (hex) => {
  hex = hex.replace('#', '')
  const r = parseInt(hex.substring(0, 2), 16)
  const g = parseInt(hex.substring(2, 4), 16)
  const b = parseInt(hex.substring(4, 6), 16)
  return `rgb(${r}, ${g}, ${b})`
}


const displayColor = (color) => {
  if (format.value === 'hex') return color
  if (format.value === 'rgb') {
    return hexToRgb(color)
  }
  return color
}


const copyColor = (color) => {
  navigator.clipboard.writeText(displayColor(color))
  showNotification(`✅ Скопировано: ${displayColor(color)}`)
}


const togglePinColor = (index) => {
  if (pinnedColorsInPalette.value.has(index)) {
    pinnedColorsInPalette.value.delete(index)
    showNotification(`📌 Цвет открепленн!`)
  } else {
    pinnedColorsInPalette.value.add(index)
    showNotification(`📌 Цвет закреплен!`)
  }
}


const isPinnedColor = (index) => {
  return pinnedColorsInPalette.value.has(index)
}


// Генерация ТОЛЬКО при нажатии кнопки с сохранением пинов
const handleGenerateClick = () => {
  const oldColors = [...colors.value]
  
  // Генерируем новую палитру
  _generatePalette()
  
  // Восстанавливаем закреплённые цвета
  pinnedColorsInPalette.value.forEach((index) => {
    if (index < oldColors.length && index < colors.value.length) {
      colors.value[index] = oldColors[index]
    }
  })
  
  emitUpdate()
  showNotification('✨ Палитра обновлена!')
}


const handleFormatChange = (fmt) => {
  format.value = fmt
  emitUpdate()
}


const changeColorCount = (count) => {
  _changeColorCount(count)
}


const savePalette = () => {
  const name = paletteName.value || `Палитра ${new Date().toLocaleDateString('ru-RU')}`
  const saved = storageManager.savePalette(colors.value, name)
  showNotification(`✅ Сохранено: ${saved.name}`)
  paletteName.value = ''
}


const showNotification = (message) => {
  notification.value = message
  setTimeout(() => {
    notification.value = ''
  }, 2500)
}


onMounted(() => {
  initPalette()
  emitUpdate()
})
</script>


<style scoped>
.generator {
  margin-bottom: 20px;
}


.generator h2 {
  margin-bottom: 20px;
  font-size: 22px;
}


.controls-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
  gap: 16px;
  margin-bottom: 20px;
}


.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}


.form-group label {
  font-weight: 600;
  font-size: 12px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}


.form-group select,
.form-group input[type='color'] {
  padding: 10px;
  border: 1px solid var(--gray-300);
  border-radius: 6px;
  font-size: 14px;
}


.button-group {
  display: flex;
  gap: 8px;
}


.count-btn,
.format-btn {
  flex: 1;
  padding: 8px 12px;
  background: var(--gray-200);
  color: var(--gray-800);
  border: 1px solid var(--gray-300);
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
  font-weight: 500;
  font-size: 13px;
}


.count-btn:hover,
.format-btn:hover {
  background: var(--gray-300);
}


.count-btn.active,
.format-btn.active {
  background: var(--primary);
  color: white;
  border-color: var(--primary);
}


.generate-btn {
  grid-column: 1 / -1;
  padding: 12px;
  font-size: 15px;
  font-weight: 600;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}


.generate-btn:hover {
  background: linear-gradient(135deg, #764ba2 0%, #667eea 100%);
  transform: translateY(-2px);
}


.palette-label {
  font-weight: 600;
  font-size: 13px;
  text-transform: uppercase;
  margin-bottom: 12px;
  color: var(--gray-700);
}


.dark-mode .palette-label {
  color: #aaa;
}


.palette-strip {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 12px;
  margin-bottom: 20px;
}


.color-swatch {
  aspect-ratio: 1;
  border-radius: 8px;
  cursor: pointer;
  position: relative;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
  border: 3px solid transparent;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  overflow: hidden;
}


.color-swatch:hover {
  transform: translateY(-6px);
  box-shadow: 0 12px 20px rgba(0, 0, 0, 0.25);
}


.color-swatch.pinned {
  border-color: var(--primary);
  box-shadow: 0 0 0 2px rgba(102, 126, 234, 0.2), 0 2px 8px rgba(0, 0, 0, 0.15);
}


.color-swatch.pinned:hover {
  box-shadow: 0 0 0 2px rgba(102, 126, 234, 0.3), 0 12px 20px rgba(0, 0, 0, 0.25);
}


.color-value {
  font-weight: 700;
  font-size: 11px;
  font-family: 'Courier New', monospace;
  letter-spacing: 1px;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.5);
  color: white;
  opacity: 0;
  transition: opacity 0.3s;
}


.color-swatch:hover .color-value {
  opacity: 1;
}


.pin-marker {
  position: absolute;
  top: 4px;
  right: 4px;
  font-size: 16px;
  background: rgba(255, 255, 255, 0.9);
  width: 24px;
  height: 24px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
}


.palette-actions {
  display: flex;
  gap: 12px;
  margin-top: 20px;
}


.save-btn {
  padding: 10px 20px;
  font-weight: 600;
  white-space: nowrap;
}


.palette-name-input {
  flex: 1;
  padding: 10px 12px;
  border: 1px solid var(--gray-300);
  border-radius: 6px;
  font-size: 14px;
}


.divider {
  height: 1px;
  background: var(--gray-200);
  margin: 20px 0;
}


.dark-mode .divider {
  background: #444;
}


.toast {
  position: fixed;
  bottom: 20px;
  right: 20px;
  background: #333;
  color: white;
  padding: 14px 20px;
  border-radius: 8px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
  animation: slideIn 0.3s ease-out;
  z-index: 1000;
}


@keyframes slideIn {
  from {
    transform: translateX(400px);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}


@media (max-width: 768px) {
  .controls-grid {
    grid-template-columns: 1fr;
  }


  .palette-strip {
    grid-template-columns: repeat(auto-fit, minmax(100px, 1fr));
  }


  .palette-actions {
    flex-direction: column;
  }


  .pin-marker {
    font-size: 14px;
  }
}
</style>
