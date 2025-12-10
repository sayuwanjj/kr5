<template>
  <div class="saved-section" :class="{ 'dark-mode': darkMode }">
    <h3>Сохраненные палитры</h3>
    <div v-if="savedPalettes.length === 0" class="empty-state">
      <p>Нет сохраненных палитр. Создайте и сохраните вашу первую палитру!</p>
    </div>
    <div v-else class="saved-list">
      <div 
        v-for="(p, idx) in savedPalettes"
        :key="idx"
        class="saved-palette"
      >
        <div class="color-preview">
          <div 
            v-for="c in p"
            :key="c"
            class="mini-color"
            :style="{ backgroundColor: c }"
          ></div>
        </div>
        <button 
          @click="$emit('load', p)"
          class="load-btn"
        >
          Загрузить
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  savedPalettes: Array,
  darkMode: Boolean
})

defineEmits(['load'])
</script>

<style scoped>
.saved-section {
  background: white;
  padding: 1.5rem;
  border-radius: 8px;
  margin: 2rem 0;
}

.dark-mode .saved-section {
  background: #2a2a2a;
  color: white;
}

.empty-state {
  text-align: center;
  padding: 2rem;
  color: #666;
}

.dark-mode .empty-state {
  color: #aaa;
}

.saved-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.saved-palette {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  background: #f0f0f0;
  border-radius: 8px;
  gap: 1rem;
}

.dark-mode .saved-palette {
  background: #3a3a3a;
}

.color-preview {
  display: flex;
  gap: 0.25rem;
  flex: 1;
}

.mini-color {
  width: 30px;
  height: 30px;
  border-radius: 4px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.load-btn {
  padding: 0.5rem 1rem;
  font-size: 0.9rem;
  white-space: nowrap;
}
</style>
