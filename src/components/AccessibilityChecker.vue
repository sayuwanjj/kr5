<template>
  <div class="checker card">
    <div class="header-section">
      <h2>♿ Проверка доступности</h2>
      <div class="palette-info">
        <div class="info-item">
          <span class="label">Формат:</span>
          <span class="value">{{ format.toUpperCase() }}</span>
        </div>
        <div class="info-item">
          <span class="label">Количество цветов:</span>
          <span class="value">{{ colors.length }}</span>
        </div>
        <div class="info-item">
          <span class="label">Тип палитры:</span>
          <span class="value">{{ getPaletteTypeName(paletteType) }}</span>
        </div>
      </div>
    </div>

    <p class="description">
      Проверьте контрастность цветов по стандартам WCAG для соответствия AA и AAA.
    </p>

    <div class="contrast-grid">
      <div v-for="(color, idx) in colors" :key="idx" class="contrast-item">
        <div class="color-preview" :style="{ backgroundColor: color }"></div>
        <div class="color-name">{{ getFormattedColor(color) }}</div>

        <div class="contrast-checks">
          <div class="check-result">
            <span class="label">vs Белый:</span>
            <span
              :class="`badge badge-${result(color, '#FFFFFF').level.toLowerCase()}`"
            >
              {{ result(color, '#FFFFFF').level }} ({{ result(color, '#FFFFFF').ratio }})
            </span>
          </div>
          <div class="check-result">
            <span class="label">vs Черный:</span>
            <span
              :class="`badge badge-${result(color, '#000000').level.toLowerCase()}`"
            >
              {{ result(color, '#000000').level }} ({{ result(color, '#000000').ratio }})
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { hexToRgb } from '../utils/colorHelpers.js'

const props = defineProps({
  colors: {
    type: Array,
    default: () => [],
  },
  paletteType: {
    type: String,
    default: 'harmonic',
  },
  format: {
    type: String,
    default: 'hex',
  },
})

const getPaletteTypeName = (type) => {
  const names = {
    harmonic: '🌈 Гармоничная',
    analogous: '↔️ Аналогичная',
    monochromatic: '⚪ Монохроматичная',
    triad: '▲ Триада',
    complementary: '⚔️ Комплементарная',
    mood: '💭 По настроению',
    harmonious: '🌈 Гармоничная',
    complementary: '🔄 Комплементарная',
    triadic: '△ Триадическая',
    analogous: '〰️ Аналогичная',
    monochromatic: '⚫ Монохроматическая',
    'mood-calm': '😌 Спокойная',
    'mood-energetic': '⚡ Энергичная',
    'mood-warm': '🔥 Тёплая',
    'mood-cool': '❄️ Холодная',
    'mood-nature': '🌿 Природная',
  }
  return names[type] || type
}

const getFormattedColor = (color) => {
  if (props.format === 'hex') return color
  if (props.format === 'rgb') return hexToRgb(color)
  return color
}

const getLuminance = (hex) => {
  const rgb = hexToRgb(hex)
  const [r, g, b] = [rgb.r, rgb.g, rgb.b].map((x) => {
    x = x / 255
    return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4)
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

const getContrastRatio = (hex1, hex2) => {
  const l1 = getLuminance(hex1)
  const l2 = getLuminance(hex2)
  const lighter = Math.max(l1, l2)
  const darker = Math.min(l1, l2)
  return (lighter + 0.05) / (darker + 0.05)
}

const getWCAGLevel = (ratio) => {
  if (ratio >= 7) return 'AAA'
  if (ratio >= 4.5) return 'AA'
  return 'Нет'
}

const result = (color1, color2) => {
  const ratio = getContrastRatio(color1, color2)
  return {
    ratio: ratio.toFixed(2),
    level: getWCAGLevel(ratio),
  }
}
</script>

<style scoped>
.header-section {
  margin-bottom: 20px;
  padding-bottom: 20px;
  border-bottom: 2px solid var(--gray-200);
}

.checker h2 {
  margin: 0 0 16px 0;
  font-size: 22px;
}

.palette-info {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
  background: var(--gray-50);
  padding: 14px;
  border-radius: 8px;
  border: 1px solid var(--gray-200);
}

.info-item {
  display: flex;
  align-items: center;
  gap: 10px;
}

.info-item .label {
  font-weight: 600;
  font-size: 12px;
  text-transform: uppercase;
  color: var(--gray-600);
  min-width: 120px;
}

.info-item .value {
  font-weight: 600;
  font-size: 14px;
  color: var(--primary);
  padding: 4px 10px;
  background: rgba(102, 126, 234, 0.1);
  border-radius: 4px;
  border: 1px solid var(--primary);
}

.description {
  color: var(--gray-600);
  font-size: 13px;
  margin-bottom: 20px;
}

.contrast-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 16px;
}

.contrast-item {
  padding: 14px;
  background: var(--gray-50);
  border-radius: 8px;
  border: 1px solid var(--gray-200);
  transition: all 0.2s;
}

.contrast-item:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.color-preview {
  width: 100%;
  height: 60px;
  border-radius: 6px;
  margin-bottom: 10px;
  border: 2px solid var(--gray-300);
  transition: transform 0.2s;
  cursor: pointer;
}

.color-preview:hover {
  transform: scale(1.02);
}

.color-name {
  font-family: 'Courier New', monospace;
  font-size: 11px;
  font-weight: 700;
  color: var(--gray-700);
  margin-bottom: 10px;
  letter-spacing: 0.5px;
  user-select: all;
}

.contrast-checks {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.check-result {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 11px;
}

.check-result .label {
  color: var(--gray-600);
  font-weight: 600;
  min-width: 70px;
}

.badge {
  padding: 2px 8px;
  border-radius: 3px;
  font-weight: 700;
  text-transform: uppercase;
  font-size: 10px;
  letter-spacing: 0.5px;
  flex-shrink: 0;
}

.badge-aa {
  background: rgba(72, 187, 120, 0.15);
  color: var(--success);
  border: 1px solid rgba(72, 187, 120, 0.3);
}

.badge-aaa {
  background: rgba(72, 187, 120, 0.25);
  color: var(--success);
  font-weight: 800;
  border: 1px solid rgba(72, 187, 120, 0.5);
}

.badge-нет {
  background: rgba(245, 101, 101, 0.15);
  color: var(--danger);
  border: 1px solid rgba(245, 101, 101, 0.3);
}

@media (max-width: 768px) {
  .palette-info {
    grid-template-columns: 1fr;
  }

  .contrast-grid {
    grid-template-columns: 1fr;
  }

  .info-item {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>