<template>
  <div class="generator-page">
    <header class="page-header">
      <div class="header-content">
        <h1>🎨 Генератор палитр</h1>
        <p>Создавай красивые цветовые палитры</p>
      </div>
      <div class="header-actions">
        <router-link to="/library" class="btn-nav">
          📚 Библиотека
        </router-link>
        <router-link to="/export" class="btn-nav">
          📤 Экспорт
        </router-link>
      </div>
    </header>

    <main class="page-content">
      <!-- CONTROLS SECTION -->
      <section class="controls-section">
        <div class="control-group">
          <label class="label">ТИП ПАЛИТРЫ</label>
          <select v-model="paletteType" class="select-control">
            <option value="harmonious">🌈 Гармоничная</option>
            <option value="complementary">🔄 Комплементарная</option>
            <option value="triadic">△ Триадическая</option>
            <option value="analogous">〰️ Аналогичная</option>
            <option value="monochromatic">⚫ Монохроматическая</option>
            <option value="mood-calm">😌 По настроению: Спокойная</option>
            <option value="mood-energetic">⚡ По настроению: Энергичная</option>
            <option value="mood-warm">🔥 По настроению: Тёплая</option>
            <option value="mood-cool">❄️ По настроению: Холодная</option>
            <option value="mood-nature">🌿 По настроению: Природная</option>
          </select>
        </div>

        <div class="control-group">
          <label class="label">БАЗОВЫЙ ЦВЕТ</label>
          <div class="color-input-group">
            <input
              v-model="baseColor"
              type="color"
              class="color-picker"
            />
            <input
              v-model="baseColor"
              type="text"
              class="color-hex"
              placeholder="#000000"
            />
          </div>
        </div>

        <div class="control-group">
          <label class="label">КОЛИЧЕСТВО ЦВЕТОВ</label>
          <div class="color-count-buttons">
            <button
              @click="colorCount = 3"
              :class="{ active: colorCount === 3 }"
              class="count-btn"
            >
              3
            </button>
            <button
              @click="colorCount = 5"
              :class="{ active: colorCount === 5 }"
              class="count-btn"
            >
              5
            </button>
            <button
              @click="colorCount = 7"
              :class="{ active: colorCount === 7 }"
              class="count-btn"
            >
              7
            </button>
          </div>
        </div>

        <div class="control-group">
          <label class="label">ФОРМАТ</label>
          <div class="format-buttons">
            <button
              @click="changeFormat('HEX')"
              :class="{ active: colorFormat === 'HEX' }"
              class="format-btn"
            >
              HEX
            </button>
            <button
              @click="changeFormat('RGB')"
              :class="{ active: colorFormat === 'RGB' }"
              class="format-btn"
            >
              RGB
            </button>
          </div>
        </div>

        <button @click="generatePalette" class="btn-generate-main">
          🔄 Генерировать новую
        </button>
      </section>

      <!-- PALETTE DISPLAY -->
      <section class="palette-display">
        <h3 class="palette-title">ТЕКУЩАЯ ПАЛИТРА (ДАБЛ-КЛИНКИТЕ НА ЦВЕТ ЧТОБЫ ЗАКРЕПИТЬ)</h3>
        <div class="colors-grid">
          <div
            v-for="(color, idx) in colors"
            :key="idx"
            class="color-card"
            :style="{ backgroundColor: color }"
            @dblclick="togglePin(idx)"
            :class="{ pinned: pinnedIndices.has(idx) }"
          >
            <div class="color-overlay">
              <p class="color-value">
                {{ getFormattedColor(color) }}
              </p>
              <p class="pin-hint" v-if="pinnedIndices.has(idx)">📌 ЗАКРЕПЛЕНО</p>
            </div>

            <div class="color-actions">
              <button
                @click.stop="togglePin(idx)"
                :class="{ active: pinnedIndices.has(idx) }"
                class="btn-pin"
                title="Закрепить цвет"
              >
                📌
              </button>
              <button
                @click.stop="copyColor(color)"
                class="btn-copy"
                title="Копировать"
              >
                📋
              </button>
              <button
                @click.stop="editColor(idx)"
                class="btn-edit"
                title="Редактировать"
              >
                ✏️
              </button>
            </div>
          </div>
        </div>
      </section>

      <!-- GENERATOR GRID -->
      <div class="generator-grid">
        <div class="generator-column">
          <palette-preview 
            :colors="colors" 
            :format="colorFormat"
          />
        </div>

        <div class="info-column">
          <color-wheel :colors="colors" />
          <accessibility-checker 
            :colors="colors" 
            :format="colorFormat.toLowerCase()"
            :palette-type="paletteType"
          />
        </div>
      </div>

      <!-- SAVE SECTION -->
      <section class="save-section">
        <button @click="openSaveDialog" class="btn-save-main">
          💾 Сохранить палитру
        </button>
      </section>
    </main>

    <!-- Color Editor Modal -->
    <div v-if="editingIdx !== null" class="modal-overlay" @click.self="editingIdx = null">
      <div class="modal">
        <h3>Редактировать цвет</h3>
        <input
          v-model="editingColor"
          type="color"
          class="color-picker-modal"
        />
        <input
          v-model="editingColor"
          type="text"
          placeholder="#000000"
          class="color-hex-modal"
          @keyup.enter="saveEditedColor"
        />
        <div class="modal-actions">
          <button @click="saveEditedColor" class="btn-save">Сохранить</button>
          <button @click="editingIdx = null" class="btn-cancel">Отмена</button>
        </div>
      </div>
    </div>

    <!-- Save Dialog Modal -->
    <div v-if="showSaveDialog" class="modal-overlay" @click.self="showSaveDialog = false">
      <div class="modal">
        <h3>💾 Сохранить палитру</h3>
        <input
          v-model="saveName"
          type="text"
          placeholder="Название палитры (опционально)"
          class="input-save"
          @keyup.enter="savePalette"
          autofocus
        />
        <div class="modal-actions">
          <button @click="savePalette" class="btn-save">✅ Сохранить</button>
          <button @click="showSaveDialog = false" class="btn-cancel">❌ Отмена</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import PalettePreview from '../src/components/PalettePreview.vue'
import ColorWheel from '../src/components/ColorWheel.vue'
import AccessibilityChecker from '../src/components/AccessibilityChecker.vue'

// State
const paletteType = ref('harmonious')
const baseColor = ref('#667eea')
const colorCount = ref(5)
const colorFormat = ref('HEX')
const colors = ref(['#667eea', '#764ba2', '#f093fb', '#4facfe', '#00f2fe'])
const pinnedIndices = ref(new Set())
const editingIdx = ref(null)
const editingColor = ref('')
const showSaveDialog = ref(false)
const saveName = ref('')

// Computed для форматирования цвета
const getFormattedColor = (hex) => {
  if (colorFormat.value === 'RGB') {
    return hexToRgb(hex)
  }
  return hex
}

// Изменение формата
const changeFormat = (format) => {
  colorFormat.value = format
}

// Generate palette based on type - ТОЛЬКО ПО КЛИКУ
const generatePalette = () => {
  const hsl = hexToHsl(baseColor.value)
  const h = hsl.h
  const s = hsl.s
  const l = hsl.l

  let newColors = []

  if (paletteType.value.startsWith('mood-')) {
    // Палитры по настроению
    newColors = generateMoodPalette(paletteType.value.replace('mood-', ''), h, s, l)
  } else {
    // Обычные палитры
    switch (paletteType.value) {
      case 'harmonious':
        newColors = generateHarmonious(h, s, l)
        break
      case 'complementary':
        newColors = generateComplementary(h, s, l)
        break
      case 'triadic':
        newColors = generateTriadic(h, s, l)
        break
      case 'analogous':
        newColors = generateAnalogous(h, s, l)
        break
      case 'monochromatic':
        newColors = generateMonochromatic(h, s, l)
        break
    }
  }

  // Keep pinned colors
  const pinnedColors = Array.from(pinnedIndices.value)
    .filter(idx => idx < colors.value.length)
    .map(idx => colors.value[idx])

  pinnedColors.forEach((color, i) => {
    const pinnedIdx = Array.from(pinnedIndices.value)[i]
    if (pinnedIdx < newColors.length) {
      newColors[pinnedIdx] = color
    }
  })

  colors.value = newColors.slice(0, colorCount.value)
}

// Mood Palettes
const generateMoodPalette = (mood, h, s, l) => {
  switch (mood) {
    case 'calm':
      // Спокойная: голубая, мягкие пастели
      return [
        hslToHex(200, 60, 70),
        hslToHex(220, 50, 75),
        hslToHex(240, 40, 80),
        hslToHex(180, 55, 70),
        hslToHex(260, 45, 75),
        hslToHex(210, 48, 72),
        hslToHex(190, 52, 68),
      ]
    case 'energetic':
      // Энергичная: яркие, насыщенные цвета
      return [
        hslToHex(0, 100, 50),
        hslToHex(30, 100, 50),
        hslToHex(60, 100, 50),
        hslToHex(120, 100, 50),
        hslToHex(240, 100, 50),
        hslToHex(300, 100, 50),
        hslToHex(15, 100, 50),
      ]
    case 'warm':
      // Тёплая: оранжевая, красная, жёлтая
      return [
        hslToHex(0, 100, 50),
        hslToHex(30, 90, 55),
        hslToHex(40, 95, 60),
        hslToHex(20, 85, 55),
        hslToHex(10, 80, 50),
        hslToHex(50, 80, 65),
        hslToHex(35, 90, 58),
      ]
    case 'cool':
      // Холодная: голубая, фиолетовая, зелёная
      return [
        hslToHex(240, 100, 50),
        hslToHex(270, 100, 50),
        hslToHex(200, 100, 50),
        hslToHex(180, 100, 45),
        hslToHex(260, 90, 55),
        hslToHex(220, 95, 48),
        hslToHex(190, 85, 52),
      ]
    case 'nature':
      // Природная: зелёная, коричневая, голубая
      return [
        hslToHex(120, 70, 50),
        hslToHex(90, 60, 55),
        hslToHex(40, 80, 60),
        hslToHex(160, 65, 45),
        hslToHex(200, 70, 55),
        hslToHex(100, 50, 50),
        hslToHex(140, 60, 48),
      ]
    default:
      return generateHarmonious(h, s, l)
  }
}

// Palette generators
const generateHarmonious = (h, s, l) => {
  return [
    hslToHex(h, s, l),
    hslToHex((h + 30) % 360, s, l),
    hslToHex((h + 60) % 360, s, l),
    hslToHex((h + 120) % 360, s, l),
    hslToHex((h + 180) % 360, s, l),
    hslToHex((h + 240) % 360, s, l),
    hslToHex((h + 300) % 360, s, l),
  ]
}

const generateComplementary = (h, s, l) => {
  return [
    hslToHex(h, s, l),
    hslToHex((h + 180) % 360, s, l),
    hslToHex((h + 30) % 360, s, l),
    hslToHex((h + 210) % 360, s, l),
    hslToHex((h + 90) % 360, s, l),
    hslToHex((h + 270) % 360, s, l),
    hslToHex((h + 150) % 360, s, l),
  ]
}

const generateTriadic = (h, s, l) => {
  return [
    hslToHex(h, s, l),
    hslToHex((h + 120) % 360, s, l),
    hslToHex((h + 240) % 360, s, l),
    hslToHex((h + 60) % 360, s, l),
    hslToHex((h + 180) % 360, s, l),
    hslToHex((h + 300) % 360, s, l),
    hslToHex((h + 30) % 360, s, l),
  ]
}

const generateAnalogous = (h, s, l) => {
  return [
    hslToHex((h - 30) % 360, s, l),
    hslToHex(h, s, l),
    hslToHex((h + 30) % 360, s, l),
    hslToHex((h + 60) % 360, s, l),
    hslToHex((h + 90) % 360, s, l),
    hslToHex((h + 120) % 360, s, l),
    hslToHex((h - 60) % 360, s, l),
  ]
}

const generateMonochromatic = (h, s, l) => {
  return [
    hslToHex(h, s, 20),
    hslToHex(h, s, 35),
    hslToHex(h, s, 50),
    hslToHex(h, s, 65),
    hslToHex(h, s, 80),
    hslToHex(h, s, 90),
    hslToHex(h, s, 95),
  ]
}

// Color converters
const hexToHsl = (hex) => {
  let r = parseInt(hex.substring(1, 3), 16) / 255
  let g = parseInt(hex.substring(3, 5), 16) / 255
  let b = parseInt(hex.substring(5, 7), 16) / 255

  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  let h = 0, s = 0
  const l = (max + min) / 2

  if (max !== min) {
    const d = max - min
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    switch (max) {
      case r:
        h = ((g - b) / d + (g < b ? 6 : 0)) / 6
        break
      case g:
        h = ((b - r) / d + 2) / 6
        break
      case b:
        h = ((r - g) / d + 4) / 6
        break
    }
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  }
}

const hslToHex = (h, s, l) => {
  h = h % 360
  s = s / 100
  l = l / 100

  const c = (1 - Math.abs(2 * l - 1)) * s
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1))
  const m = l - c / 2
  let r = 0, g = 0, b = 0

  if (h >= 0 && h < 60) {
    r = c
    g = x
    b = 0
  } else if (h >= 60 && h < 120) {
    r = x
    g = c
    b = 0
  } else if (h >= 120 && h < 180) {
    r = 0
    g = c
    b = x
  } else if (h >= 180 && h < 240) {
    r = 0
    g = x
    b = c
  } else if (h >= 240 && h < 300) {
    r = x
    g = 0
    b = c
  } else if (h >= 300 && h < 360) {
    r = c
    g = 0
    b = x
  }

  r = Math.round((r + m) * 255)
  g = Math.round((g + m) * 255)
  b = Math.round((b + m) * 255)

  return '#' + [r, g, b].map(x => x.toString(16).padStart(2, '0')).join('').toUpperCase()
}

const hexToRgb = (hex) => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  if (!result) return 'N/A'
  return `rgb(${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)})`
}

// Actions
const togglePin = (idx) => {
  if (pinnedIndices.value.has(idx)) {
    pinnedIndices.value.delete(idx)
  } else {
    pinnedIndices.value.add(idx)
  }
}

const copyColor = (color) => {
  const colorToCopy = colorFormat.value === 'RGB' ? hexToRgb(color) : color
  navigator.clipboard.writeText(colorToCopy)
  alert(`📋 Скопировано: ${colorToCopy}`)
}

const editColor = (idx) => {
  editingIdx.value = idx
  editingColor.value = colors.value[idx]
}

const saveEditedColor = () => {
  if (editingIdx.value !== null && editingColor.value) {
    colors.value[editingIdx.value] = editingColor.value
    editingIdx.value = null
  }
}

const openSaveDialog = () => {
  saveName.value = ''
  showSaveDialog.value = true
}

const savePalette = () => {
  try {
    const palettes = JSON.parse(localStorage.getItem('color-palettes') || '[]')

    const newPalette = {
      id: Date.now().toString(),
      name: saveName.value.trim() || `Палитра ${new Date().toLocaleDateString('ru-RU')}`,
      colors: colors.value,
      type: paletteType.value,
      createdAt: new Date().toISOString(),
      isFavorite: false,
    }

    palettes.push(newPalette)
    localStorage.setItem('color-palettes', JSON.stringify(palettes))

    console.log('✅ Палитра сохранена:', newPalette)

    showSaveDialog.value = false
    saveName.value = ''

    alert(`✅ Палитра "${newPalette.name}" сохранена!`)
  } catch (error) {
    console.error('❌ Ошибка:', error)
    alert('❌ Ошибка сохранения!')
  }
}
</script>

<style scoped>
.generator-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
  margin-bottom: 40px;
  color: white;
  flex-wrap: wrap;
}

.header-content h1 {
  margin: 0 0 8px 0;
  font-size: 36px;
  font-weight: 800;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
}

.header-content p {
  margin: 0;
  font-size: 16px;
  opacity: 0.95;
}

.header-actions {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.btn-nav {
  padding: 12px 24px;
  background: white;
  color: #667eea;
  text-decoration: none;
  border-radius: 6px;
  font-weight: 700;
  transition: all 0.2s;
  white-space: nowrap;
  text-align: center;
  display: inline-block;
  cursor: pointer;
  border: none;
  font-size: 14px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
}

.btn-nav:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.2);
}

.page-content {
  max-width: 1400px;
  margin: 0 auto;
}

/* CONTROLS SECTION */
.controls-section {
  background: white;
  padding: 24px;
  border-radius: 12px;
  margin-bottom: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  align-items: end;
}

.control-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.label {
  font-size: 12px;
  font-weight: 700;
  color: #6b7280;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.select-control {
  padding: 10px 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 14px;
  background: white;
  color: #1f2937;
  cursor: pointer;
  font-weight: 600;
  transition: all 0.2s;
}

.select-control:hover {
  border-color: #667eea;
}

.select-control:focus {
  outline: none;
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.color-input-group {
  display: flex;
  gap: 8px;
}

.color-picker {
  width: 50px;
  height: 44px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
}

.color-picker:hover {
  border-color: #667eea;
}

.color-hex {
  flex: 1;
  padding: 10px 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 14px;
  font-family: 'Courier New', monospace;
  font-weight: 600;
  text-transform: uppercase;
  transition: all 0.2s;
}

.color-hex:focus {
  outline: none;
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.color-count-buttons {
  display: flex;
  gap: 8px;
}

.count-btn {
  flex: 1;
  padding: 10px;
  border: 1px solid #d1d5db;
  background: white;
  color: #1f2937;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 700;
  font-size: 14px;
  transition: all 0.2s;
}

.count-btn:hover {
  border-color: #667eea;
  background: #f0f4ff;
}

.count-btn.active {
  background: #667eea;
  color: white;
  border-color: #667eea;
}

.format-buttons {
  display: flex;
  gap: 8px;
}

.format-btn {
  flex: 1;
  padding: 10px;
  border: 1px solid #d1d5db;
  background: white;
  color: #1f2937;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 700;
  font-size: 14px;
  transition: all 0.2s;
}

.format-btn:hover {
  border-color: #667eea;
  background: #f0f4ff;
}

.format-btn.active {
  background: #667eea;
  color: white;
  border-color: #667eea;
}

.btn-generate-main {
  padding: 12px 24px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 700;
  font-size: 16px;
  transition: all 0.2s;
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
  grid-column: 1 / -1;
}

.btn-generate-main:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(102, 126, 234, 0.4);
}

/* PALETTE DISPLAY */
.palette-display {
  background: white;
  padding: 24px;
  border-radius: 12px;
  margin-bottom: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.palette-title {
  margin: 0 0 16px 0;
  font-size: 12px;
  font-weight: 700;
  color: #6b7280;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.colors-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  gap: 12px;
}

.color-card {
  aspect-ratio: 1;
  border-radius: 12px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
  transition: all 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 3px solid transparent;
}

.color-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.2);
}

.color-card.pinned {
  border-color: #fcd34d;
}

.color-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  opacity: 0;
  transition: opacity 0.2s;
  padding: 8px;
  text-align: center;
}

.color-card:hover .color-overlay {
  opacity: 1;
}

.color-value {
  margin: 0;
  font-size: 13px;
  font-weight: 700;
  font-family: 'Courier New', monospace;
  color: rgb(0, 0, 0);
  text-shadow: 0 1px 2px rgb(255, 254, 254);
}

.pin-hint {
  margin: 0;
  font-size: 11px;
  color: #fcd34d;
  font-weight: 700;
}

.color-actions {
  position: absolute;
  bottom: 8px;
  left: 8px;
  right: 8px;
  display: flex;
  gap: 4px;
  opacity: 0;
  transition: opacity 0.2s;
}

.color-card:hover .color-actions {
  opacity: 1;
}

.btn-pin,
.btn-copy,
.btn-edit {
  flex: 1;
  padding: 6px;
  background: white;
  color: #1f2937;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 12px;
  font-weight: 700;
  transition: all 0.2s;
}

.btn-pin:hover,
.btn-copy:hover,
.btn-edit:hover {
  transform: scale(1.1);
}

.btn-pin.active {
  background: #fcd34d;
  color: #92400e;
}

/* GENERATOR GRID */
.generator-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
  gap: 24px;
  margin-bottom: 24px;
}

.generator-column,
.info-column {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.save-section {
  display: flex;
  justify-content: center;
  padding: 24px;
}

.btn-save-main {
  padding: 16px 48px;
  background: white;
  color: #667eea;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 700;
  font-size: 16px;
  transition: all 0.2s;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.2);
}

.btn-save-main:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
}

/* MODALS */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 20px;
}

.modal {
  background: white;
  border-radius: 16px;
  padding: 32px;
  max-width: 450px;
  width: 100%;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  animation: slideUp 0.3s ease-out;
}

.modal h3 {
  margin: 0 0 20px 0;
  font-size: 20px;
  font-weight: 700;
  color: #1f2937;
}

.color-picker-modal {
  width: 100%;
  height: 80px;
  border: 2px solid #e5e7eb;
  border-radius: 8px;
  cursor: pointer;
  margin-bottom: 12px;
}

.color-hex-modal {
  width: 100%;
  padding: 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 14px;
  font-family: 'Courier New', monospace;
  margin-bottom: 20px;
  font-weight: 700;
  text-transform: uppercase;
}

.color-hex-modal:focus {
  outline: none;
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.input-save {
  width: 100%;
  padding: 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 14px;
  margin-bottom: 20px;
  font-family: inherit;
}

.input-save:focus {
  outline: none;
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.modal-actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.btn-save {
  padding: 12px;
  background: #667eea;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 700;
  transition: all 0.2s;
}

.btn-save:hover {
  background: #5568d3;
}

.btn-cancel {
  padding: 12px;
  background: #f3f4f6;
  color: #1f2937;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 700;
  transition: all 0.2s;
}

.btn-cancel:hover {
  background: #e5e7eb;
}

@keyframes slideUp {
  from {
    transform: translateY(30px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

@media (max-width: 768px) {
  .controls-section {
    grid-template-columns: 1fr;
  }

  .btn-generate-main {
    grid-column: 1;
  }

  .colors-grid {
    grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
  }

  .header-content h1 {
    font-size: 28px;
  }

  .generator-grid {
    grid-template-columns: 1fr;
  }
}
</style>