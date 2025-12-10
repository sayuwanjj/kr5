<template>
  <div class="export">
    <h2>💾 Экспорт палитры</h2>

    <div class="export-options">
      <button
        v-for="fmt in exportFormats"
        :key="fmt"
        @click="exportAs(fmt)"
        :class="{ active: selectedFormat === fmt }"
        class="format-btn"
      >
        {{ fmt }}
      </button>
    </div>

    <div class="code-preview card">
      <div class="code-header">
        <span class="code-format">{{ selectedFormat }}</span>
        <button @click="copyCode" class="copy-btn">📋 Скопировать</button>
      </div>
      <textarea v-model="exportCode" readonly rows="12" class="code-area"></textarea>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { storageManager } from '../utils/storageManager.js'

defineProps({
  colors: {
    type: Array,
    default: () => [],
  },
})

const exportFormats = ['CSS переменные', 'SCSS переменные', 'Tailwind Config', 'JSON']
const selectedFormat = ref('CSS переменные')

const palette = computed(() => {
  return storageManager.getCurrentPalette()
})

const exportCode = computed(() => {
  const colors = palette.value.length > 0 ? palette.value : ['#667eea', '#764ba2', '#f093fb', '#4facfe', '#00f2fe']

  if (selectedFormat.value === 'CSS переменные') {
    return `:root {
${colors.map((c, i) => `  --цвет-${i + 1}: ${c};`).join('\n')}
}`
  }

  if (selectedFormat.value === 'SCSS переменные') {
    return colors.map((c, i) => `$цвет-${i + 1}: ${c};`).join('\n')
  }

  if (selectedFormat.value === 'Tailwind Config') {
    const colorObj = colors.reduce((acc, c, i) => {
      acc[`'цвет-${i + 1}'`] = c
      return acc
    }, {})
    return `module.exports = {
  theme: {
    extend: {
      colors: ${JSON.stringify(colorObj, null, 2).replace(/"/g, "'")}
    }
  }
}`
  }

  if (selectedFormat.value === 'JSON') {
    return JSON.stringify({ colors, created: new Date().toISOString() }, null, 2)
  }

  return ''
})

const exportAs = (format) => {
  selectedFormat.value = format
}

const copyCode = () => {
  navigator.clipboard.writeText(exportCode.value)
  alert('✅ Код скопирован в буфер обмена!')
}
</script>

<style scoped>
.export h2 {
  margin-bottom: 20px;
  font-size: 22px;
}

.export-options {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
  gap: 12px;
  margin-bottom: 20px;
}

.format-btn {
  padding: 10px 16px;
  background: var(--gray-200);
  color: var(--gray-800);
  border: 1px solid var(--gray-300);
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
  font-weight: 500;
  font-size: 13px;
}

.format-btn:hover {
  background: var(--gray-300);
}

.format-btn.active {
  background: var(--primary);
  color: white;
  border-color: var(--primary);
}

.code-preview {
  display: flex;
  flex-direction: column;
}

.code-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--gray-200);
}

.dark-mode .code-header {
  border-color: #444;
}

.code-format {
  font-weight: 600;
  font-size: 12px;
  text-transform: uppercase;
  color: var(--gray-700);
}

.dark-mode .code-format {
  color: #aaa;
}

.copy-btn {
  padding: 6px 12px;
  font-size: 12px;
}

.code-area {
  width: 100%;
  padding: 12px;
  border: 1px solid var(--gray-300);
  border-radius: 6px;
  font-family: 'Courier New', monospace;
  font-size: 12px;
  resize: vertical;
  background: var(--gray-50);
  color: #333;
  line-height: 1.4;
}

.dark-mode .code-area {
  background: #1a1a1a;
  color: #e0e0e0;
  border-color: #444;
}

@media (max-width: 768px) {
  .export-options {
    grid-template-columns: 1fr 1fr;
  }
}
</style>
