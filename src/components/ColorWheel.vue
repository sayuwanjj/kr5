<template>
  <div class="color-wheel-container">
    <div class="wheel-header">
      <h2>🎯 Цветовой круг</h2>
      <div class="size-control">
        <input 
          v-model.number="wheelSize" 
          type="range" 
          min="200" 
          max="500" 
          step="10"
          class="slider"
        />
        <span class="size-display">{{ wheelSize }}px</span>
      </div>
    </div>

    <div class="wheel-display">
      <svg 
        :width="wheelSize" 
        :height="wheelSize"
        :viewBox="`0 0 ${wheelSize} ${wheelSize}`"
        class="wheel"
      >
        <!-- Градусная сетка цветов -->
        <g v-for="degree in 360" :key="degree">
          <defs>
            <linearGradient :id="`grad-${degree}`" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" :style="`stop-color:hsl(${degree},0%,100%)`" />
              <stop offset="50%" :style="`stop-color:hsl(${degree},70%,60%)`" />
              <stop offset="100%" :style="`stop-color:hsl(${degree},100%,50%)`" />
            </linearGradient>
          </defs>

          <path
            :d="`M ${wheelSize/2} ${wheelSize/2} L ${getX(degree, wheelSize/2.5)} ${getY(degree, wheelSize/2.5)} A ${wheelSize/2.5} ${wheelSize/2.5} 0 0 1 ${getX(degree+1, wheelSize/2.5)} ${getY(degree+1, wheelSize/2.5)} Z`"
            :fill="`hsl(${degree}, 100%, 50%)`"
          />
        </g>

        <!-- Цвета из палитры -->
        <g v-for="(color, index) in colors" :key="`color-${index}`">
          <!-- Линия -->
          <line
            :x1="wheelSize / 2"
            :y1="wheelSize / 2"
            :x2="getColorX(color)"
            :y2="getColorY(color)"
            :stroke="color"
            :stroke-width="isPinned(index) ? 3 : 2"
            :opacity="isPinned(index) ? 1 : 0.7"
          />

          <!-- Точка -->
          <circle
            :cx="getColorX(color)"
            :cy="getColorY(color)"
            :r="isPinned(index) ? 9 : 7"
            :fill="color"
            :stroke="isPinned(index) ? '#667eea' : 'white'"
            :stroke-width="isPinned(index) ? 3 : 2"
            class="color-dot"
          />

          <!-- Номер -->
          <text
            :x="getColorX(color)"
            :y="getColorY(color) - 16"
            text-anchor="middle"
            :fill="isPinned(index) ? '#667eea' : '#222'"
            font-size="12"
            font-weight="bold"
            pointer-events="none"
          >
            {{ index + 1 }}
          </text>
        </g>

        <!-- Центр -->
        <circle
          :cx="wheelSize / 2"
          :cy="wheelSize / 2"
          r="15"
          fill="white"
          stroke="#667eea"
          stroke-width="2"
        />
      </svg>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { hexToHsl } from '../utils/colorHelpers.js'

defineProps({
  colors: {
    type: Array,
    default: () => [],
  },
  pinnedIndices: {
    type: Set,
    default: () => new Set(),
  },
})

const wheelSize = ref(350)

const getX = (angle, radius) => {
  return wheelSize.value / 2 + radius * Math.cos((angle * Math.PI) / 180 - Math.PI / 2)
}

const getY = (angle, radius) => {
  return wheelSize.value / 2 + radius * Math.sin((angle * Math.PI) / 180 - Math.PI / 2)
}

const getColorHue = (color) => {
  return hexToHsl(color).h
}

const getColorX = (color) => {
  const hue = getColorHue(color)
  return getX(hue, wheelSize.value / 2.5)
}

const getColorY = (color) => {
  const hue = getColorHue(color)
  return getY(hue, wheelSize.value / 2.5)
}

const isPinned = (index) => {
  return false // Если нужны пины - доделаю
}
</script>

<style scoped>
.color-wheel-container {
  padding: 20px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.wheel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  gap: 20px;
}

.wheel-header h2 {
  margin: 0;
  font-size: 20px;
}

.size-control {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 13px;
  font-weight: 600;
}

.slider {
  width: 120px;
  height: 5px;
  cursor: pointer;
}

.size-display {
  min-width: 50px;
  text-align: right;
  color: #667eea;
  font-weight: 700;
}

.wheel-display {
  display: flex;
  justify-content: center;
  padding: 20px;
}

.wheel {
  max-width: 100%;
  height: auto;
  filter: drop-shadow(0 4px 12px rgba(0, 0, 0, 0.15));
  border-radius: 50%;
}

.color-dot {
  cursor: pointer;
  transition: all 0.2s;
}

.color-dot:hover {
  filter: drop-shadow(0 0 8px rgba(102, 126, 234, 0.6));
}

@media (max-width: 600px) {
  .wheel-header {
    flex-direction: column;
    align-items: flex-start;
  }

  .size-control {
    width: 100%;
  }

  .slider {
    flex: 1;
  }
}
</style>
