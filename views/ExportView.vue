<template>
  <div class="export-page" :class="{ 'dark-mode': isDarkMode }">
    <header class="page-header">
      <div class="header-content">
        <h1>📤 Экспорт и обмен</h1>
      </div>
      <div class="header-actions">
      <router-link to="/" class="btn-back">
        ← Вернуться на главную
      </router-link>
      </div>
    </header>

    <main class="page-layout">
      <!-- LEFT SIDE - Main Content -->
      <div class="main-content">
        <!-- Выбор палитры -->
        <section class="palette-selector-section">
          <h2>📚 Выбери палитру для экспорта</h2>
          <div class="selector-container">
            <select v-model="selectedPaletteId" class="select-palette" @change="loadSelectedPalette">
              <option value="">-- Текущая палитра --</option>
              <option v-for="palette in allPalettes" :key="palette.id" :value="palette.id">
                {{ palette.name }}
              </option>
            </select>
            <p v-if="selectedPaletteName" class="selected-info">
              Выбрана: <strong>{{ selectedPaletteName }}</strong>
            </p>
          </div>

          <!-- Превью выбранной палитры -->
          <div class="palette-preview-strip">
            <div
              v-for="(color, idx) in colors"
              :key="idx"
              class="color-strip"
              :style="{ backgroundColor: color }"
              :title="color"
            >
              <span class="color-label">{{ color }}</span>
            </div>
          </div>
        </section>

        <!-- ЭКСПОРТ -->
        <section class="export-section">
          <h2>📤 Экспорт кода</h2>

          <!-- Format Selector -->
          <div class="format-tabs">
            <button
              @click="exportFormat = 'css'"
              :class="{ active: exportFormat === 'css' }"
              class="format-btn"
            >
              CSS Variables
            </button>
            <button
              @click="exportFormat = 'scss'"
              :class="{ active: exportFormat === 'scss' }"
              class="format-btn"
            >
              SCSS Variables
            </button>
            <button
              @click="exportFormat = 'tailwind'"
              :class="{ active: exportFormat === 'tailwind' }"
              class="format-btn"
            >
              Tailwind Config
            </button>
            <button
              @click="exportFormat = 'json'"
              :class="{ active: exportFormat === 'json' }"
              class="format-btn"
            >
              JSON
            </button>
          </div>

          <!-- Code Preview -->
          <div class="code-wrapper">
            <div class="code-preview">
              <pre><code>{{ generatedCode }}</code></pre>
            </div>

            <div class="code-actions">
              <button @click="copyCode" class="action-btn copy">
                📋 Копировать
              </button>
              <button @click="downloadCode" class="action-btn download">
                ⬇️ Скачать файл
              </button>
            </div>
          </div>
        </section>

        <!-- ПРЕВЬЮ -->
        <section class="preview-section">
          <h2>🎨 Превью компонентов</h2>

          <div class="preview-tabs">
            <button
              @click="previewType = 'buttons'"
              :class="{ active: previewType === 'buttons' }"
              class="preview-btn"
            >
              Кнопки
            </button>
            <button
              @click="previewType = 'cards'"
              :class="{ active: previewType === 'cards' }"
              class="preview-btn"
            >
              Карточки
            </button>
            <button
              @click="previewType = 'gradient'"
              :class="{ active: previewType === 'gradient' }"
              class="preview-btn"
            >
              Градиент
            </button>
            <button
              @click="previewType = 'palette'"
              :class="{ active: previewType === 'palette' }"
              class="preview-btn"
            >
              Палитра
            </button>
            <button
              @click="previewType = 'stats'"
              :class="{ active: previewType === 'stats' }"
              class="preview-btn"
            >
              Статистика
            </button>
          </div>

          <div class="preview-content">
            <!-- Buttons -->
            <div v-show="previewType === 'buttons'" class="preview-demo">
              <div class="buttons-grid">
                <button
                  v-for="(color, idx) in colors"
                  :key="idx"
                  class="demo-button"
                  :style="{ backgroundColor: color }"
                >
                  Цвет {{ idx + 1 }}
                </button>
              </div>
            </div>

            <!-- Cards -->
            <div v-show="previewType === 'cards'" class="preview-demo">
              <div class="cards-grid">
                <div
                  v-for="(color, idx) in colors"
                  :key="idx"
                  class="demo-card"
                  :style="{ borderLeftColor: color, backgroundColor: hexToRgba(color, 0.05) }"
                >
                  <h4>{{ color }}</h4>
                  <p><strong>RGB:</strong> {{ hexToRgb(color) }}</p>
                  <p><strong>HSL:</strong> {{ hexToHsl(color) }}</p>
                </div>
              </div>
            </div>

            <!-- Gradient -->
            <div v-show="previewType === 'gradient'" class="preview-demo">
              <div
                class="gradient-box"
                :style="{ background: `linear-gradient(135deg, ${colors.join(', ')})` }"
              />
              <code class="gradient-code">
                linear-gradient(135deg, {{ colors.join(', ') }})
              </code>
            </div>

            <!-- Palette -->
            <div v-show="previewType === 'palette'" class="preview-demo">
              <div class="palette-list">
                <div
                  v-for="(color, idx) in colors"
                  :key="idx"
                  class="palette-row"
                >
                  <div class="color-box" :style="{ backgroundColor: color }" />
                  <div class="color-info">
                    <p class="hex">{{ color }}</p>
                    <p class="rgb">{{ hexToRgb(color) }}</p>
                    <p class="hsl">{{ hexToHsl(color) }}</p>
                  </div>
                </div>
              </div>
            </div>

            <!-- Stats -->
            <div v-show="previewType === 'stats'" class="preview-demo">
              <div class="stats-grid">
                <div class="stat-card">
                  <h4>📊 Количество цветов</h4>
                  <p class="stat-value">{{ colors.length }}</p>
                </div>
                <div class="stat-card">
                  <h4>🎨 Средняя яркость</h4>
                  <p class="stat-value">{{ avgBrightness }}%</p>
                </div>
                <div class="stat-card">
                  <h4>⚡ Контрастность</h4>
                  <p class="stat-value">{{ contrast }}</p>
                </div>
                <div class="stat-card">
                  <h4>🌈 Диапазон оттенков</h4>
                  <p class="stat-value">{{ hueRange }}°</p>
                </div>
              </div>

              <div class="palette-spectrum">
                <h4>Спектр палитры</h4>
                <div class="spectrum-bar">
                  <div
                    v-for="(color, idx) in colors"
                    :key="idx"
                    class="spectrum-segment"
                    :style="{ backgroundColor: color, flex: 1 }"
                    :title="`${color} - ${hexToHsl(color)}`"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      <!-- RIGHT SIDE - Sidebar -->
      <aside class="sidebar">
        <!-- Информация -->
        <div class="sidebar-card info-card">
          <h3>📋 Информация</h3>
          <div class="info-item">
            <span class="label">Всего цветов:</span>
            <span class="value">{{ colors.length }}</span>
          </div>
          <div class="info-item">
            <span class="label">Сохранённые палитры:</span>
            <span class="value">{{ allPalettes.length }}</span>
          </div>
          <div class="info-item">
            <span class="label">Избранные палитры:</span>
            <span class="value">{{ favoritePalettes }}</span>
          </div>
        </div>

        <!-- Быстрый доступ к палитрам -->
        <div class="sidebar-card palettes-card">
          <h3>⭐ Избранные палитры</h3>
          <div v-if="favoritePalettesList.length === 0" class="empty-palettes">
            <p>Нет избранных палитр</p>
          </div>
          <div v-else class="palettes-list">
            <div
              v-for="palette in favoritePalettesList"
              :key="palette.id"
              class="palette-item"
              @click="selectPaletteFromList(palette.id)"
              :class="{ active: selectedPaletteId === palette.id }"
            >
              <div class="palette-colors-mini">
                <div
                  v-for="(color, idx) in palette.colors.slice(0, 3)"
                  :key="idx"
                  class="color-mini"
                  :style="{ backgroundColor: color }"
                />
              </div>
              <span class="palette-name-mini">{{ palette.name }}</span>
            </div>
          </div>
        </div>

        <!-- Поделиться палитрой -->
        <div class="sidebar-card share-card">
          <h3>🔗 Поделиться</h3>
          <button @click="generateShareLink" class="share-btn">
            🔗 Создать ссылку
          </button>

          <div v-if="shareLink" class="share-result">
            <div class="share-box">
              <input :value="shareLink" type="text" readonly class="share-input" />
              <button @click="copyShareLink" class="copy-btn">📋</button>
            </div>
            <p class="share-id">ID: <code>{{ shareId }}</code></p>
          </div>
        </div>

        <!-- Настройки -->
        <div class="sidebar-card settings-card">
          <h3>⚙️ Настройки</h3>
          <button @click="clearAllData" class="settings-btn danger">
            🗑️ Очистить данные
          </button>
          <p class="warning-text">
            ⚠️ Это удалит все сохранённые палитры
          </p>
        </div>
      </aside>
    </main>

    <footer class="page-footer">
      <p>&copy; 2024 Генератор цветовых палитр. Все права защищены.</p>
    </footer>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'

const isDarkMode = ref(localStorage.getItem('export-dark-mode') === 'true')
const exportFormat = ref('css')
const previewType = ref('buttons')
const shareLink = ref('')
const shareId = ref('')
const selectedPaletteId = ref('')
const selectedPaletteName = ref('')

const colors = ref(['#667eea', '#764ba2', '#f093fb', '#4facfe', '#00f2fe'])
const allPalettes = ref([])

// Load palettes from localStorage
const loadPalettes = () => {
  const saved = localStorage.getItem('color-palettes')
  if (saved) {
    try {
      allPalettes.value = JSON.parse(saved)
    } catch (e) {
      console.error('Error loading palettes:', e)
    }
  }
}

// Load selected palette
const loadSelectedPalette = () => {
  if (!selectedPaletteId.value) {
    selectedPaletteName.value = ''
    colors.value = ['#667eea', '#764ba2', '#f093fb', '#4facfe', '#00f2fe']
    return
  }

  const palette = allPalettes.value.find(p => p.id === selectedPaletteId.value)
  if (palette) {
    selectedPaletteName.value = palette.name
    colors.value = [...palette.colors]
  }
}

// Select palette from list
const selectPaletteFromList = (paletteId) => {
  selectedPaletteId.value = paletteId
  loadSelectedPalette()
}

const favoritePalettes = computed(() => {
  return allPalettes.value.filter(p => p.isFavorite).length
})

const favoritePalettesList = computed(() => {
  return allPalettes.value.filter(p => p.isFavorite).slice(0, 5)
})

// Code generation
const generatedCode = computed(() => {
  const name = selectedPaletteName.value.toLowerCase().replace(/\s+/g, '-') || 'palette'

  switch (exportFormat.value) {
    case 'css':
      return generateCSS(name)
    case 'scss':
      return generateSCSS(name)
    case 'tailwind':
      return generateTailwind(name)
    case 'json':
      return generateJSON()
    default:
      return ''
  }
})

const generateCSS = (name) => {
  let code = `:root {\n`
  colors.value.forEach((color, idx) => {
    code += `  --color-${idx + 1}: ${color};\n`
  })
  code += `}\n\n`
  code += `/* Использование: */\n`
  code += `.button {\n`
  code += `  background: var(--color-1);\n`
  code += `  color: white;\n`
  code += `}`
  return code
}

const generateSCSS = (name) => {
  let code = `// ${name} palette\n`
  code += `$${name}: (\n`
  colors.value.forEach((color, idx) => {
    const comma = idx < colors.value.length - 1 ? ',' : ''
    code += `  '${idx + 1}': ${color}${comma}\n`
  })
  code += `);\n\n`
  code += `// Использование:\n`
  code += `.button {\n`
  code += `  background: map-get($${name}, '1');\n`
  code += `}`
  return code
}

const generateTailwind = (name) => {
  let code = `// tailwind.config.js\n`
  code += `module.exports = {\n`
  code += `  theme: {\n`
  code += `    extend: {\n`
  code += `      colors: {\n`
  code += `        ${name}: {\n`
  colors.value.forEach((color, idx) => {
    code += `          '${(idx + 1) * 100}': '${color}',\n`
  })
  code += `        },\n`
  code += `      },\n`
  code += `    },\n`
  code += `  },\n`
  code += `}`
  return code
}

const generateJSON = () => {
  return JSON.stringify({
    name: selectedPaletteName.value || 'Palette',
    colors: colors.value,
    exportedAt: new Date().toISOString(),
  }, null, 2)
}

// Color converters
const hexToRgb = (hex) => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  if (!result) return 'N/A'
  return `rgb(${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)})`
}

const hexToRgba = (hex, alpha) => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  if (!result) return 'rgba(0,0,0,0)'
  return `rgba(${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}, ${alpha})`
}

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

  return `hsl(${Math.round(h * 360)}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%)`
}

// Stats
const avgBrightness = computed(() => {
  const avg = colors.value.reduce((sum, color) => {
    const r = parseInt(color.substring(1, 3), 16)
    const g = parseInt(color.substring(3, 5), 16)
    const b = parseInt(color.substring(5, 7), 16)
    const brightness = (r * 299 + g * 587 + b * 114) / 1000
    return sum + brightness
  }, 0) / colors.value.length
  return Math.round(avg / 255 * 100)
})

const contrast = computed(() => {
  const first = colors.value[0]
  const last = colors.value[colors.value.length - 1]
  const r1 = parseInt(first.substring(1, 3), 16)
  const g1 = parseInt(first.substring(3, 5), 16)
  const b1 = parseInt(first.substring(5, 7), 16)
  const r2 = parseInt(last.substring(1, 3), 16)
  const g2 = parseInt(last.substring(3, 5), 16)
  const b2 = parseInt(last.substring(5, 7), 16)

  const contrast = Math.sqrt((r1 - r2) ** 2 + (g1 - g2) ** 2 + (b1 - b2) ** 2) / 442.5 * 100
  return contrast > 70 ? '🔥 Высокий' : contrast > 40 ? '⚡ Средний' : '😌 Низкий'
})

const hueRange = computed(() => {
  const hues = colors.value.map(color => {
    let r = parseInt(color.substring(1, 3), 16) / 255
    let g = parseInt(color.substring(3, 5), 16) / 255
    let b = parseInt(color.substring(5, 7), 16) / 255
    const max = Math.max(r, g, b)
    const min = Math.min(r, g, b)
    let h = 0
    if (max !== min) {
      const d = max - min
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
    return Math.round(h * 360)
  })

  const maxHue = Math.max(...hues)
  const minHue = Math.min(...hues)
  return Math.max(maxHue - minHue, 360 - (maxHue - minHue))
})

// Actions
const copyCode = () => {
  navigator.clipboard.writeText(generatedCode.value)
  alert('✅ Код скопирован!')
}

const downloadCode = () => {
  const ext = exportFormat.value === 'json' ? 'json' : exportFormat.value
  const filename = `palette.${ext}`
  const element = document.createElement('a')
  element.setAttribute('href', `data:text/plain;charset=utf-8,${encodeURIComponent(generatedCode.value)}`)
  element.setAttribute('download', filename)
  element.style.display = 'none'
  document.body.appendChild(element)
  element.click()
  document.body.removeChild(element)
}

const generateShareLink = () => {
  if (colors.value.length === 0) {
    alert('⚠️ Палитра пуста!')
    return
  }

  shareId.value = Date.now().toString()
  const encodedColors = colors.value.join(',')
  shareLink.value = `${window.location.origin}?palette=${shareId.value}&colors=${encodedColors}`

  const shared = JSON.parse(localStorage.getItem('shared-palettes') || '{}')
  shared[shareId.value] = {
    name: selectedPaletteName.value || 'Palette',
    colors: colors.value,
    createdAt: new Date().toISOString(),
  }
  localStorage.setItem('shared-palettes', JSON.stringify(shared))
  alert('✅ Ссылка создана!')
}

const copyShareLink = () => {
  navigator.clipboard.writeText(shareLink.value)
  alert('✅ Ссылка скопирована!')
}

const clearAllData = () => {
  if (!confirm('Вы уверены? Это удалит все сохранённые палитры!')) return
  localStorage.removeItem('color-palettes')
  localStorage.removeItem('shared-palettes')
  localStorage.removeItem('color-collections')
  allPalettes.value = []
  selectedPaletteId.value = ''
  selectedPaletteName.value = ''
  alert('✅ Данные очищены!')
  loadPalettes()
}

loadPalettes()
</script>

<style scoped>
/* LIGHT MODE */
.export-page {
  min-height: 100vh;
  background: #f0f4f8;
  color: #1f2937;
  transition: all 0.3s ease;
  display: flex;
  flex-direction: column;
}

/* DARK MODE */
.export-page.dark-mode {
  background: #1a1a2e;
  color: #e0e0e0;
}

/* HEADER */
.page-header {
  background: white;
  padding: 24px 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  margin-bottom: 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
  flex-wrap: wrap;
  border-bottom: 2px solid #e5e7eb;
}

.export-page.dark-mode .page-header {
  background: #16213e;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
  border-color: #2d3561;
}

.header-content h1 {
  margin: 0;
  font-size: 28px;
  font-weight: 700;
}

.header-actions {
  display: flex;
  gap: 12px;
}

.theme-toggle {
  padding: 8px 16px;
  background: #667eea;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 600;
  font-size: 12px;
  transition: all 0.2s;
}

.theme-toggle:hover {
  background: #5568d3;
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

.export-page.dark-mode .btn-back {
  background: #0f3460;
  color: #667eea;
  border-color: #2d3561;
}

.btn-back:hover {
  background: #f0f4ff;
}

/* MAIN LAYOUT */
.page-layout {
  display: grid;
  grid-template-columns: 1fr 340px;
  gap: 24px;
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 20px 40px;
  width: 100%;
}

.main-content {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.sidebar {
  display: flex;
  flex-direction: column;
  gap: 16px;
  height: fit-content;
  position: sticky;
  top: 20px;
}

/* SIDEBAR CARDS */
.sidebar-card {
  background: white;
  padding: 20px;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.export-page.dark-mode .sidebar-card {
  background: #16213e;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
}

.sidebar-card h3 {
  margin: 0 0 16px 0;
  font-size: 16px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 8px;
}

/* INFO CARD */
.info-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 0;
  border-bottom: 1px solid #f0f0f0;
}

.export-page.dark-mode .info-item {
  border-color: #2d3561;
}

.info-item:last-child {
  border-bottom: none;
}

.info-item .label {
  font-size: 12px;
  color: #6b7280;
}

.export-page.dark-mode .info-item .label {
  color: #b0b0b0;
}

.info-item .value {
  font-size: 14px;
  font-weight: 700;
  color: #667eea;
}

/* PALETTES CARD */
.palettes-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.palette-item {
  display: flex;
  gap: 8px;
  align-items: center;
  padding: 8px;
  background: #f8fafc;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
  border: 1px solid #e5e7eb;
}

.export-page.dark-mode .palette-item {
  background: #0f3460;
  border-color: #2d3561;
}

.palette-item:hover {
  background: #f0f4ff;
  border-color: #667eea;
}

.export-page.dark-mode .palette-item:hover {
  background: #1f4788;
  border-color: #667eea;
}

.palette-item.active {
  background: #e0e7ff;
  border-color: #667eea;
}

.export-page.dark-mode .palette-item.active {
  background: #1f4788;
  border-color: #667eea;
}

.palette-colors-mini {
  display: flex;
  gap: 2px;
}

.color-mini {
  width: 20px;
  height: 20px;
  border-radius: 3px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.2);
}

.palette-name-mini {
  font-size: 11px;
  font-weight: 600;
  flex: 1;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.empty-palettes {
  text-align: center;
  padding: 12px 0;
}

.empty-palettes p {
  margin: 0;
  font-size: 12px;
  color: #9ca3af;
}

/* PALETTE SELECTOR SECTION */
.palette-selector-section {
  background: white;
  padding: 24px;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.export-page.dark-mode .palette-selector-section {
  background: #16213e;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
}

.palette-selector-section h2 {
  margin: 0 0 16px 0;
  font-size: 18px;
  font-weight: 700;
}

.selector-container {
  margin-bottom: 16px;
}

.select-palette {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 14px;
  background: white;
  color: #1f2937;
  cursor: pointer;
  font-weight: 600;
}

.export-page.dark-mode .select-palette {
  background: #0f3460;
  color: #e0e0e0;
  border-color: #2d3561;
}

.select-palette:focus {
  outline: none;
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.selected-info {
  margin: 8px 0 0 0;
  font-size: 12px;
  color: #667eea;
  font-weight: 600;
}

.palette-preview-strip {
  display: flex;
  gap: 2px;
  height: 50px;
  border-radius: 6px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.color-strip {
  flex: 1;
  cursor: pointer;
  position: relative;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
}

.color-strip:hover {
  filter: brightness(1.1);
}

.color-label {
  background: rgba(0, 0, 0, 0.5);
  color: white;
  padding: 2px 6px;
  border-radius: 3px;
  font-size: 9px;
  font-weight: 600;
  opacity: 0;
  transition: opacity 0.2s;
}

.color-strip:hover .color-label {
  opacity: 1;
}

/* SHARE CARD */
.share-btn {
  width: 100%;
  padding: 10px;
  background: #667eea;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 600;
  font-size: 13px;
  transition: all 0.2s;
  margin-bottom: 12px;
}

.share-btn:hover {
  background: #5568d3;
}

.share-result {
  padding: 12px;
  background: #f0f4ff;
  border: 1px solid #e0e7ff;
  border-radius: 6px;
}

.export-page.dark-mode .share-result {
  background: #0f3460;
  border-color: #2d3561;
}

.share-box {
  display: flex;
  gap: 6px;
  margin-bottom: 8px;
}

.share-input {
  flex: 1;
  padding: 6px 8px;
  border: 1px solid #d1d5db;
  border-radius: 4px;
  font-size: 11px;
  font-family: 'Courier New', monospace;
  background: white;
  color: #1f2937;
}

.export-page.dark-mode .share-input {
  background: #16213e;
  color: #e0e0e0;
  border-color: #2d3561;
}

.copy-btn {
  padding: 6px 12px;
  background: white;
  color: #667eea;
  border: 1px solid #d1d5db;
  border-radius: 4px;
  cursor: pointer;
  font-weight: 600;
  transition: all 0.2s;
}

.export-page.dark-mode .copy-btn {
  background: #0f3460;
  color: #667eea;
  border-color: #2d3561;
}

.copy-btn:hover {
  background: #f0f4ff;
}

.share-id {
  margin: 0;
  font-size: 11px;
  color: #6b7280;
}

.export-page.dark-mode .share-id {
  color: #b0b0b0;
}

.share-id code {
  background: white;
  padding: 2px 4px;
  border-radius: 3px;
  color: #667eea;
  font-family: 'Courier New', monospace;
}

.export-page.dark-mode .share-id code {
  background: #16213e;
}

/* SETTINGS CARD */
.settings-btn {
  width: 100%;
  padding: 10px;
  background: white;
  color: #1f2937;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 600;
  font-size: 13px;
  transition: all 0.2s;
  margin-bottom: 8px;
}

.export-page.dark-mode .settings-btn {
  background: #0f3460;
  color: #e0e0e0;
  border-color: #2d3561;
}

.settings-btn:hover {
  background: #f3f4f6;
}

.export-page.dark-mode .settings-btn:hover {
  background: #1f4788;
}

.settings-btn.danger {
  background: #fee2e2;
  color: #991b1b;
  border-color: #fecaca;
}

.export-page.dark-mode .settings-btn.danger {
  background: #7f1d1d;
  color: #fecaca;
  border-color: #991b1b;
}

.settings-btn.danger:hover {
  background: #fecaca;
}

.warning-text {
  margin: 0;
  font-size: 11px;
  color: #dc2626;
  font-weight: 500;
}

.export-page.dark-mode .warning-text {
  color: #fca5a5;
}

/* SECTIONS */
.export-section,
.preview-section {
  background: white;
  padding: 24px;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.export-page.dark-mode .export-section,
.export-page.dark-mode .preview-section {
  background: #16213e;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
}

h2 {
  margin: 0 0 20px 0;
  font-size: 18px;
  font-weight: 700;
}

/* FORMAT TABS */
.format-tabs,
.preview-tabs {
  display: flex;
  gap: 8px;
  margin-bottom: 20px;
  flex-wrap: wrap;
}

.format-btn,
.preview-btn {
  padding: 8px 14px;
  border: 1px solid #d1d5db;
  background: white;
  color: #1f2937;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 600;
  font-size: 12px;
  transition: all 0.2s;
}

.export-page.dark-mode .format-btn,
.export-page.dark-mode .preview-btn {
  background: #0f3460;
  color: #e0e0e0;
  border-color: #2d3561;
}

.format-btn:hover,
.preview-btn:hover {
  border-color: #667eea;
  background: #f0f4ff;
}

.export-page.dark-mode .format-btn:hover,
.export-page.dark-mode .preview-btn:hover {
  background: #1f4788;
}

.format-btn.active,
.preview-btn.active {
  background: #667eea;
  color: white;
  border-color: #667eea;
}

/* CODE PREVIEW */
.code-wrapper {
  display: grid;
  gap: 12px;
}

.code-preview {
  background: #1f2937;
  border-radius: 8px;
  padding: 16px;
  max-height: 350px;
  overflow-y: auto;
}

.export-page.dark-mode .code-preview {
  background: #0f1419;
}

.code-preview code {
  color: #10b981;
  font-family: 'Courier New', monospace;
  font-size: 11px;
  line-height: 1.5;
  display: block;
  white-space: pre-wrap;
  word-break: break-all;
}

.code-actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}

.action-btn {
  padding: 10px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 600;
  font-size: 12px;
  transition: all 0.2s;
}

.action-btn.copy {
  background: #667eea;
  color: white;
}

.action-btn.copy:hover {
  background: #5568d3;
}

.action-btn.download {
  background: #f3f4f6;
  color: #1f2937;
  border: 1px solid #d1d5db;
}

.export-page.dark-mode .action-btn.download {
  background: #0f3460;
  color: #e0e0e0;
  border-color: #2d3561;
}

.action-btn.download:hover {
  background: #e5e7eb;
}

.export-page.dark-mode .action-btn.download:hover {
  background: #1f4788;
}

/* PREVIEW DEMO */
.preview-content {
  min-height: 250px;
  animation: fadeIn 0.3s;
}

.preview-demo {
  padding: 20px;
  background: #f8fafc;
  border-radius: 8px;
}

.export-page.dark-mode .preview-demo {
  background: #0f3460;
}

.buttons-grid {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.demo-button {
  padding: 10px 20px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  color: white;
  font-weight: 600;
  font-size: 13px;
  transition: all 0.2s;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
}

.demo-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
}

.cards-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
  gap: 12px;
}

.demo-card {
  padding: 12px;
  border-left: 3px solid;
  border-radius: 6px;
  background: white;
  transition: all 0.2s;
}

.export-page.dark-mode .demo-card {
  background: #16213e;
}

.demo-card h4 {
  margin: 0 0 6px 0;
  font-size: 12px;
  font-weight: 600;
}

.demo-card p {
  margin: 3px 0;
  font-size: 10px;
  color: #6b7280;
}

.export-page.dark-mode .demo-card p {
  color: #b0b0b0;
}

.gradient-box {
  width: 100%;
  height: 120px;
  border-radius: 8px;
  margin-bottom: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.gradient-code {
  display: block;
  padding: 10px;
  background: #1f2937;
  color: #10b981;
  border-radius: 6px;
  font-family: 'Courier New', monospace;
  font-size: 10px;
  word-break: break-all;
}

.export-page.dark-mode .gradient-code {
  background: #0f1419;
}

.palette-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.palette-row {
  display: flex;
  gap: 10px;
  align-items: center;
  padding: 8px;
  background: white;
  border-radius: 6px;
}

.export-page.dark-mode .palette-row {
  background: #0f3460;
}

.color-box {
  width: 50px;
  height: 50px;
  border-radius: 6px;
  flex-shrink: 0;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
}

.color-info {
  flex: 1;
  min-width: 0;
}

.color-info p {
  margin: 1px 0;
  font-size: 10px;
  font-family: 'Courier New', monospace;
}

.hex {
  font-weight: 600;
  color: #1f2937;
}

.export-page.dark-mode .hex {
  color: #e0e0e0;
}

.rgb,
.hsl {
  color: #6b7280;
}

.export-page.dark-mode .rgb,
.export-page.dark-mode .hsl {
  color: #b0b0b0;
}

/* STATS */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  margin-bottom: 20px;
}

.stat-card {
  padding: 12px;
  background: white;
  border-radius: 8px;
  text-align: center;
  border: 1px solid #e5e7eb;
}

.export-page.dark-mode .stat-card {
  background: #0f3460;
  border-color: #2d3561;
}

.stat-card h4 {
  margin: 0 0 6px 0;
  font-size: 11px;
  color: #6b7280;
}

.export-page.dark-mode .stat-card h4 {
  color: #b0b0b0;
}

.stat-value {
  margin: 0;
  font-size: 18px;
  font-weight: 700;
  color: #667eea;
}

.palette-spectrum {
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid #e5e7eb;
}

.export-page.dark-mode .palette-spectrum {
  border-color: #2d3561;
}

.palette-spectrum h4 {
  margin: 0 0 10px 0;
  font-size: 13px;
  font-weight: 600;
}

.spectrum-bar {
  display: flex;
  gap: 1px;
  height: 35px;
  border-radius: 6px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.spectrum-segment {
  cursor: pointer;
  transition: opacity 0.2s;
}

.spectrum-segment:hover {
  opacity: 0.8;
}

/* FOOTER */
.page-footer {
  background: white;
  padding: 16px 20px;
  text-align: center;
  border-top: 1px solid #e5e7eb;
  margin-top: auto;
}

.export-page.dark-mode .page-footer {
  background: #16213e;
  border-color: #2d3561;
}

.page-footer p {
  margin: 0;
  font-size: 12px;
  color: #9ca3af;
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

/* RESPONSIVE */
@media (max-width: 1024px) {
  .page-layout {
    grid-template-columns: 1fr;
  }

  .sidebar {
    position: static;
  }
}

@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    align-items: flex-start;
    padding: 16px;
  }

  .header-actions {
    width: 100%;
    flex-direction: column;
  }

  .theme-toggle,
  .btn-back {
    width: 100%;
    text-align: center;
  }

  .page-layout {
    padding: 0 16px 24px;
    gap: 16px;
  }

  .export-section,
  .preview-section,
  .palette-selector-section,
  .sidebar-card {
    padding: 16px;
  }

  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .cards-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .code-actions {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 480px) {
  .header-content h1 {
    font-size: 20px;
  }

  .format-tabs,
  .preview-tabs {
    gap: 4px;
  }

  .format-btn,
  .preview-btn {
    padding: 6px 10px;
    font-size: 11px;
  }

  .code-preview {
    max-height: 250px;
  }

  .preview-demo {
    padding: 12px;
  }

  .stats-grid {
    grid-template-columns: 1fr;
  }
}
</style>
