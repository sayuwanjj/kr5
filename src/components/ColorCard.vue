<template>
  <div
    class="color-card"
    :style="{ backgroundColor: color }"
    @click="copyToClipboard"
    :title="`Click to copy ${displayValue}`"
  >
    <div class="color-overlay">
      <div class="color-content">
        <div class="color-value">{{ displayValue }}</div>
        <div class="color-actions" @click.stop>
          <button
            class="action-btn"
            @click="copyToClipboard"
            :title="`Copy ${displayValue}`"
          >
            📋
          </button>
          <button
            class="action-btn"
            :class="{ pinned: isPinned }"
            @click="$emit('toggle-pin')"
            :title="isPinned ? 'Unpin' : 'Pin'"
          >
            {{ isPinned ? '📌' : '📍' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { hexToRgb } from '../utils/colorHelpers.js'

const props = defineProps({
  color: {
    type: String,
    required: true,
  },
  format: {
    type: String,
    default: 'HEX',
  },
  isPinned: Boolean,
})

const emit = defineEmits(['toggle-pin', 'copy'])

const getLuminance = (hex) => {
  const rgb = hexToRgb(hex)
  const [r, g, b] = [rgb.r, rgb.g, rgb.b].map((x) => {
    x = x / 255
    return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4)
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

const textColor = computed(() => {
  const luminance = getLuminance(props.color)
  return luminance > 0.5 ? '#000000' : '#FFFFFF'
})

const displayValue = computed(() => {
  if (props.format === 'HEX') return props.color
  if (props.format === 'RGB') {
    const rgb = hexToRgb(props.color)
    return `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`
  }
  return props.color
})

const copyToClipboard = () => {
  navigator.clipboard.writeText(displayValue.value)
  emit('copy', displayValue.value)
}
</script>

<style scoped>
.color-card {
  aspect-ratio: 1;
  border-radius: 8px;
  overflow: hidden;
  cursor: pointer;
  position: relative;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
  border: 2px solid transparent;
}

.color-card:hover {
  transform: translateY(-6px);
  box-shadow: 0 12px 20px rgba(0, 0, 0, 0.25);
  border-color: rgba(255, 255, 255, 0.3);
}

.color-overlay {
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.3s;
}

.color-card:hover .color-overlay {
  opacity: 1;
}

.color-content {
  text-align: center;
  color: white;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.5);
}

.color-value {
  font-weight: 700;
  font-size: 13px;
  margin-bottom: 12px;
  font-family: 'Courier New', monospace;
  letter-spacing: 1px;
}

.color-actions {
  display: flex;
  gap: 8px;
  justify-content: center;
}

.action-btn {
  background: rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(255, 255, 255, 0.4);
  color: white;
  padding: 6px 10px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.2s;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.action-btn:hover {
  background: rgba(0, 0, 0, 0.5);
  transform: scale(1.1);
}

.action-btn.pinned {
  background: rgba(255, 255, 255, 0.3);
  border-color: rgba(255, 255, 255, 0.6);
}
</style>