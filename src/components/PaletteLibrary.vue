<template>
  <div class="library">
    <div class="library-header">
    </div>

    <!-- ПОИСК -->
    <div class="search-section">
      <input
        v-model="searchQuery"
        type="text"
        placeholder="🔍 Поиск по названию..."
        class="search-input"
      />
    </div>

    <!-- ФИЛЬТРЫ/ВКЛАДКИ -->
    <div class="filter-tabs">
      <button
        @click="activeTab = 'all'"
        :class="{ active: activeTab === 'all' }"
        class="filter-btn"
      >
        📋 Все палитры ({{ allPalettes.length }})
      </button>
      <button
        @click="activeTab = 'favorites'"
        :class="{ active: activeTab === 'favorites' }"
        class="filter-btn"
      >
        ⭐ Избранные ({{ favoritePalettes.length }})
      </button>
      <button
        @click="activeTab = 'collections'"
        :class="{ active: activeTab === 'collections' }"
        class="filter-btn"
      >
        📁 Коллекции ({{ collections.length }})
      </button>
    </div>

    <!-- ВСЕ ПАЛИТРЫ -->
    <div v-if="activeTab === 'all'" class="tab-content">
      <div v-if="displayPalettes.length === 0" class="empty-state">
        <p>🔍 Палитры не найдены</p>
      </div>
      <div v-else class="palettes-grid">
        <div v-for="palette in displayPalettes" :key="palette.id" class="palette-card">
          <!-- Цветовая полоса -->
          <div class="palette-colors">
            <div
              v-for="(color, idx) in palette.colors"
              :key="idx"
              class="color-cell"
              :style="{ backgroundColor: color }"
              @click="copyToClipboard(color)"
              :title="`Нажми для копирования: ${color}`"
            >
              <span class="color-code">{{ color }}</span>
            </div>
          </div>

          <!-- Информация -->
          <div class="palette-info">
            <h4>{{ palette.name }}</h4>
            <p class="palette-date">
              {{ formatDate(palette.createdAt) }}
            </p>
          </div>

          <!-- Действия -->
          <div class="palette-actions">
            <button
              @click="toggleFavorite(palette.id)"
              :class="{ active: palette.isFavorite }"
              class="action-icon"
              title="Избранное"
            >
              {{ palette.isFavorite ? '⭐' : '☆' }}
            </button>
            <button
              @click="openEditDialog(palette)"
              class="action-icon"
              title="Редактировать"
            >
              ✏️
            </button>
            <button
              @click="openAddToCollection(palette)"
              class="action-icon"
              title="Добавить в коллекцию"
            >
              📁
            </button>
            <button
              @click="deletePalette(palette.id)"
              class="action-icon delete"
              title="Удалить"
            >
              🗑️
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- ИЗБРАННЫЕ -->
    <div v-if="activeTab === 'favorites'" class="tab-content">
      <div v-if="favoritePalettes.length === 0" class="empty-state">
        <p>⭐ Нет избранных палитр</p>
      </div>
      <div v-else class="palettes-grid">
        <div v-for="palette in favoritePalettes" :key="palette.id" class="palette-card">
          <div class="palette-colors">
            <div
              v-for="(color, idx) in palette.colors"
              :key="idx"
              class="color-cell"
              :style="{ backgroundColor: color }"
              @click="copyToClipboard(color)"
              :title="`Нажми для копирования: ${color}`"
            >
              <span class="color-code">{{ color }}</span>
            </div>
          </div>

          <div class="palette-info">
            <h4>{{ palette.name }}</h4>
            <p class="palette-date">{{ formatDate(palette.createdAt) }}</p>
          </div>

          <div class="palette-actions">
            <button
              @click="toggleFavorite(palette.id)"
              class="action-icon active"
              title="Убрать из избранного"
            >
              ⭐
            </button>
            <button @click="openEditDialog(palette)" class="action-icon">✏️</button>
            <button
              @click="openAddToCollection(palette)"
              class="action-icon"
              title="Добавить в коллекцию"
            >
              📁
            </button>
            <button @click="deletePalette(palette.id)" class="action-icon delete">
              🗑️
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- КОЛЛЕКЦИИ -->
    <div v-if="activeTab === 'collections'" class="tab-content">
      <button @click="openCreateCollection" class="btn-new-collection">
        ➕ Новая коллекция
      </button>

      <div v-if="collections.length === 0" class="empty-state">
        <p>📁 Нет коллекций</p>
      </div>

      <div v-else class="collections-grid">
        <div v-for="collection in collections" :key="collection.id" class="collection-card">
          <h4>{{ collection.name }}</h4>
          <p class="collection-desc">{{ collection.description }}</p>
          <p class="collection-count">
            📚 {{ collection.paletteIds.length }} палитр
          </p>

          <div class="collection-actions">
            <button @click="viewCollection(collection)" class="action-icon" title="Просмотр">👁️</button>
            <button @click="editCollection(collection)" class="action-icon">✏️</button>
            <button @click="deleteCollection(collection.id)" class="action-icon delete">
              🗑️
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- МОДАЛЬ: Сохранение палитры -->
    <div v-if="dialogSave" class="modal-overlay" @click.self="dialogSave = false">
      <div class="modal">
        <h3>💾 Сохранить палитру</h3>

        <input
          v-model="saveName"
          type="text"
          placeholder="Введи название палитры"
          class="modal-input"
        />

        <div class="modal-preview">
          <p>Превью:</p>
          <div class="preview-colors">
            <div
              v-for="color in currentColors"
              :key="color"
              class="preview-color"
              :style="{ backgroundColor: color }"
            />
          </div>
        </div>

        <div class="modal-actions">
          <button @click="savePalette" class="btn-primary">Сохранить</button>
          <button @click="dialogSave = false" class="btn-secondary">Отмена</button>
        </div>
      </div>
    </div>

    <!-- МОДАЛЬ: Редактирование палитры -->
    <div v-if="editPalette" class="modal-overlay" @click.self="editPalette = null">
      <div class="modal">
        <h3>✏️ Редактировать палитру</h3>

        <input
          v-model="editPalette.name"
          type="text"
          class="modal-input"
        />

        <div class="colors-editor">
          <p>Цвета:</p>
          <div
            v-for="(color, idx) in editPalette.colors"
            :key="idx"
            class="color-editor-item"
          >
            <input
              v-model="editPalette.colors[idx]"
              type="color"
              class="color-picker"
            />
            <input
              v-model="editPalette.colors[idx]"
              type="text"
              class="color-hex"
              placeholder="#000000"
            />
            <button @click="removeColor(idx)" class="btn-remove">✕</button>
          </div>
        </div>

        <div class="modal-actions">
          <button @click="savePaletteChanges" class="btn-primary">Сохранить</button>
          <button @click="editPalette = null" class="btn-secondary">Отмена</button>
        </div>
      </div>
    </div>

    <!-- МОДАЛЬ: Новая коллекция -->
    <div v-if="dialogNewCollection" class="modal-overlay" @click.self="dialogNewCollection = false">
      <div class="modal">
        <h3>📁 Новая коллекция</h3>

        <input
          v-model="collectionName"
          type="text"
          placeholder="Название коллекции"
          class="modal-input"
        />

        <textarea
          v-model="collectionDesc"
          placeholder="Описание (опционально)"
          class="modal-input"
          rows="3"
        />

        <div class="modal-actions">
          <button @click="createCollection" class="btn-primary">Создать</button>
          <button @click="dialogNewCollection = false" class="btn-secondary">Отмена</button>
        </div>
      </div>
    </div>

    <!-- МОДАЛЬ: Редактирование коллекции -->
    <div v-if="editingCollection" class="modal-overlay" @click.self="editingCollection = null">
      <div class="modal">
        <h3>✏️ Редактировать коллекцию</h3>

        <input
          v-model="editingCollection.name"
          type="text"
          class="modal-input"
        />

        <textarea
          v-model="editingCollection.description"
          placeholder="Описание"
          class="modal-input"
          rows="3"
        />

        <div class="modal-actions">
          <button @click="updateCollection" class="btn-primary">Сохранить</button>
          <button @click="editingCollection = null" class="btn-secondary">Отмена</button>
        </div>
      </div>
    </div>

    <!-- МОДАЛЬ: Добавление палитры в коллекцию -->
    <div v-if="dialogAddToCollection" class="modal-overlay" @click.self="dialogAddToCollection = false">
      <div class="modal">
        <h3>📁 Добавить в коллекцию</h3>

        <p style="margin: 0 0 16px 0; color: #6b7280; font-size: 14px;">
          Выбери коллекцию или создай новую:
        </p>

        <div v-if="collections.length === 0" class="empty-state" style="padding: 20px 0;">
          <p>📁 Нет коллекций. Создай первую!</p>
        </div>
        <div v-else class="collections-select-list">
          <label v-for="collection in collections" :key="collection.id" class="collection-checkbox">
            <input
              type="checkbox"
              :checked="selectedCollections.includes(collection.id)"
              @change="toggleCollectionSelect(collection.id)"
            />
            <span>{{ collection.name }}</span>
          </label>
        </div>

        <div class="modal-actions">
          <button @click="addPaletteToCollections" class="btn-primary">Добавить</button>
          <button @click="dialogAddToCollection = false" class="btn-secondary">Отмена</button>
        </div>
      </div>
    </div>

    <!-- МОДАЛЬ: Просмотр коллекции -->
    <div v-if="viewingCollection" class="modal-overlay" @click.self="viewingCollection = null">
      <div class="modal">
        <h3>📁 {{ viewingCollection.name }}</h3>

        <p style="margin: 0 0 16px 0; color: #6b7280; font-size: 14px;">
          {{ viewingCollection.description }}
        </p>

        <div v-if="collectionPalettes.length === 0" class="empty-state" style="padding: 20px 0;">
          <p>🔍 В коллекции нет палитр</p>
        </div>
        <div v-else class="collection-palettes-view">
          <div v-for="palette in collectionPalettes" :key="palette.id" class="palette-mini">
            <div class="palette-colors-mini">
              <div
                v-for="(color, idx) in palette.colors"
                :key="idx"
                class="color-cell-mini"
                :style="{ backgroundColor: color }"
              />
            </div>
            <p class="palette-name-mini">{{ palette.name }}</p>
            <button
              @click="removePaletteFromCollection(palette.id)"
              class="btn-remove-small"
              title="Удалить из коллекции"
            >
              ✕
            </button>
          </div>
        </div>

        <div class="modal-actions">
          <button @click="viewingCollection = null" class="btn-secondary">Закрыть</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'

const props = defineProps({
  currentColors: {
    type: Array,
    default: () => ['#667eea', '#764ba2', '#f093fb', '#4facfe', '#00f2fe'],
  },
})

// ===== STATE =====
const searchQuery = ref('')
const activeTab = ref('all')

const allPalettes = ref([])
const collections = ref([])

const dialogSave = ref(false)
const saveName = ref('')

const editPalette = ref(null)
const dialogNewCollection = ref(false)
const collectionName = ref('')
const collectionDesc = ref('')
const editingCollection = ref(null)

const dialogAddToCollection = ref(false)
const selectedPaletteId = ref(null)
const selectedCollections = ref([])

const viewingCollection = ref(null)

// ===== COMPUTED =====
const displayPalettes = computed(() => {
  let result = allPalettes.value

  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(p => p.name.toLowerCase().includes(query))
  }

  return result
})

const favoritePalettes = computed(() => {
  return allPalettes.value.filter(p => p.isFavorite)
})

const collectionPalettes = computed(() => {
  if (!viewingCollection.value) return []
  return allPalettes.value.filter(p => viewingCollection.value.paletteIds.includes(p.id))
})

// ===== METHODS =====
const loadData = () => {
  try {
    const saved = localStorage.getItem('color-palettes')
    if (saved) {
      allPalettes.value = JSON.parse(saved)
    }

    const colsSaved = localStorage.getItem('color-collections')
    if (colsSaved) {
      collections.value = JSON.parse(colsSaved)
    }
  } catch (e) {
    console.error('Ошибка загрузки:', e)
  }
}

const savePalettes = () => {
  localStorage.setItem('color-palettes', JSON.stringify(allPalettes.value))
}

const saveCollections = () => {
  localStorage.setItem('color-collections', JSON.stringify(collections.value))
}

const openSaveDialog = () => {
  saveName.value = ''
  dialogSave.value = true
}

const savePalette = () => {
  if (!saveName.value.trim()) {
    alert('Введи название!')
    return
  }

  const newPalette = {
    id: Date.now().toString(),
    name: saveName.value,
    colors: [...props.currentColors],
    createdAt: new Date().toISOString(),
    isFavorite: false,
  }

  allPalettes.value.push(newPalette)
  savePalettes()

  dialogSave.value = false
  saveName.value = ''

  alert('✅ Палитра сохранена!')
}

const toggleFavorite = (paletteId) => {
  const palette = allPalettes.value.find(p => p.id === paletteId)
  if (palette) {
    palette.isFavorite = !palette.isFavorite
    savePalettes()
  }
}

const openEditDialog = (palette) => {
  editPalette.value = {
    ...palette,
    colors: [...palette.colors],
  }
}

const removeColor = (idx) => {
  if (editPalette.value.colors.length > 1) {
    editPalette.value.colors.splice(idx, 1)
  }
}

const savePaletteChanges = () => {
  if (!editPalette.value.name.trim()) {
    alert('Введи название!')
    return
  }

  const idx = allPalettes.value.findIndex(p => p.id === editPalette.value.id)
  if (idx !== -1) {
    allPalettes.value[idx] = {
      ...editPalette.value,
      updatedAt: new Date().toISOString(),
    }
    savePalettes()
  }

  editPalette.value = null
  alert('✅ Палитра обновлена!')
}

const deletePalette = (paletteId) => {
  if (!confirm('Удалить палитру?')) return

  allPalettes.value = allPalettes.value.filter(p => p.id !== paletteId)
  
  // Удаляем палитру из всех коллекций
  collections.value.forEach(collection => {
    collection.paletteIds = collection.paletteIds.filter(id => id !== paletteId)
  })
  
  savePalettes()
  saveCollections()
}

const openCreateCollection = () => {
  collectionName.value = ''
  collectionDesc.value = ''
  dialogNewCollection.value = true
}

const createCollection = () => {
  if (!collectionName.value.trim()) {
    alert('Введи название коллекции!')
    return
  }

  const newCollection = {
    id: Date.now().toString(),
    name: collectionName.value,
    description: collectionDesc.value,
    paletteIds: [],
    createdAt: new Date().toISOString(),
  }

  collections.value.push(newCollection)
  saveCollections()

  dialogNewCollection.value = false
  collectionName.value = ''
  collectionDesc.value = ''

  alert('✅ Коллекция создана!')
}

const editCollection = (collection) => {
  editingCollection.value = {
    ...collection,
  }
}

const updateCollection = () => {
  if (!editingCollection.value.name.trim()) {
    alert('Введи название!')
    return
  }

  const idx = collections.value.findIndex(c => c.id === editingCollection.value.id)
  if (idx !== -1) {
    collections.value[idx] = editingCollection.value
    saveCollections()
  }

  editingCollection.value = null
  alert('✅ Коллекция обновлена!')
}

const deleteCollection = (collectionId) => {
  if (!confirm('Удалить коллекцию?')) return

  collections.value = collections.value.filter(c => c.id !== collectionId)
  saveCollections()
}

const openAddToCollection = (palette) => {
  selectedPaletteId.value = palette.id
  selectedCollections.value = []
  dialogAddToCollection.value = true
}

const toggleCollectionSelect = (collectionId) => {
  const idx = selectedCollections.value.indexOf(collectionId)
  if (idx === -1) {
    selectedCollections.value.push(collectionId)
  } else {
    selectedCollections.value.splice(idx, 1)
  }
}

const addPaletteToCollections = () => {
  if (selectedCollections.value.length === 0) {
    alert('Выбери хотя бы одну коллекцию!')
    return
  }

  selectedCollections.value.forEach(collectionId => {
    const collection = collections.value.find(c => c.id === collectionId)
    if (collection && !collection.paletteIds.includes(selectedPaletteId.value)) {
      collection.paletteIds.push(selectedPaletteId.value)
    }
  })

  saveCollections()
  dialogAddToCollection.value = false
  selectedPaletteId.value = null
  selectedCollections.value = []

  alert('✅ Палитра добавлена в коллекции!')
}

const viewCollection = (collection) => {
  viewingCollection.value = collection
}

const removePaletteFromCollection = (paletteId) => {
  if (!confirm('Удалить палитру из коллекции?')) return

  if (viewingCollection.value) {
    viewingCollection.value.paletteIds = viewingCollection.value.paletteIds.filter(
      id => id !== paletteId
    )
    saveCollections()
  }
}

const copyToClipboard = (color) => {
  navigator.clipboard.writeText(color)
  alert(`📋 Скопировано: ${color}`)
}

const formatDate = (dateString) => {
  return new Date(dateString).toLocaleDateString('ru-RU', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

// Загрузить данные при монтировании
loadData()
</script>

<style scoped>
.library {
  padding: 24px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  margin-top: 24px;
}

.library-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  gap: 16px;
}

.library-header h2 {
  margin: 0;
  font-size: 22px;
  color: #1f2937;
}

.btn-save {
  padding: 10px 20px;
  background: #667eea;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 600;
  font-size: 14px;
  transition: all 0.2s;
  white-space: nowrap;
}

.btn-save:hover {
  background: #5568d3;
  transform: translateY(-1px);
}

/* ПОИСК */
.search-section {
  margin-bottom: 20px;
}

.search-input {
  width: 100%;
  padding: 12px 16px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 14px;
  transition: all 0.2s;
}

.search-input:focus {
  outline: none;
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

/* ФИЛЬТРЫ */
.filter-tabs {
  display: flex;
  gap: 8px;
  margin-bottom: 24px;
  flex-wrap: wrap;
}

.filter-btn {
  padding: 8px 16px;
  border: 1px solid var(--border-color);
  background: var(--bg-secondary);
  color: #1f2937 !important;
  border-radius: 6px;
  cursor: pointer;
  font-size: 13px;
  font-weight: 600;
  transition: all 0.2s;
}

.filter-btn:hover {
  border-color: #667eea;
  background: var(--btn-hover);
}

.filter-btn.active {
  background: #667eea;
  color: white;
  border-color: #667eea;
}

/* КОНТЕНТ */
.tab-content {
  animation: fadeIn 0.3s ease-in-out;
}

.empty-state {
  text-align: center;
  padding: 60px 20px;
  color: #9ca3af;
  font-size: 16px;
}

/* ГРИД ПАЛИТР */
.palettes-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 16px;
}

.palette-card {
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  overflow: hidden;
  background: white;
  transition: all 0.2s;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
}

.palette-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}

.palette-colors {
  display: flex;
  height: 80px;
  position: relative;
}

.color-cell {
  flex: 1;
  cursor: pointer;
  position: relative;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
}

.color-cell:hover {
  filter: brightness(1.1);
}

.color-code {
  background: rgba(0, 0, 0, 0.5);
  color: white;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 10px;
  font-weight: 600;
  opacity: 0;
  transition: opacity 0.2s;
}

.color-cell:hover .color-code {
  opacity: 1;
}

.palette-info {
  padding: 12px 16px;
  border-bottom: 1px solid #f3f4f6;
}

.palette-info h4 {
  margin: 0 0 4px 0;
  font-size: 14px;
  font-weight: 600;
  color: #1f2937;
}

.palette-date {
  margin: 0;
  font-size: 12px;
  color: #9ca3af;
}

.palette-actions {
  display: flex;
  gap: 4px;
  padding: 8px 12px;
}

.action-icon {
  flex: 1;
  padding: 8px;
  border: none;
  background: #f3f4f6;
  border-radius: 4px;
  cursor: pointer;
  font-size: 16px;
  transition: all 0.2s;
}

.action-icon:hover {
  background: #e5e7eb;
}

.action-icon.active {
  background: #fef3c7;
}

.action-icon.delete:hover {
  background: #fee2e2;
}

/* КОЛЛЕКЦИИ */
.btn-new-collection {
  padding: 10px 20px;
  background: #f3f4f6;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 600;
  margin-bottom: 16px;
  transition: all 0.2s;
}

.btn-new-collection:hover {
  background: #e5e7eb;
}

.collections-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 16px;
}

.collection-card {
  padding: 16px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  background: white;
  transition: all 0.2s;
}

.collection-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}

.collection-card h4 {
  margin: 0 0 8px 0;
  font-size: 14px;
  font-weight: 600;
  color: #1f2937;
}

.collection-desc {
  margin: 0 0 8px 0;
  font-size: 12px;
  color: #9ca3af;
  line-height: 1.4;
}

.collection-count {
  margin: 0 0 12px 0;
  font-size: 13px;
  font-weight: 600;
  color: #667eea;
}

.collection-actions {
  display: flex;
  gap: 4px;
}

/* МОДАЛИ */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
  padding: 20px;
}

.modal {
  background: white;
  border-radius: 12px;
  padding: 24px;
  max-width: 500px;
  width: 100%;
  max-height: 80vh;
  overflow-y: auto;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
}

.modal h3 {
  margin: 0 0 20px 0;
  font-size: 18px;
  color: #1f2937;
}

.modal-input {
  width: 100%;
  padding: 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 14px;
  margin-bottom: 16px;
  font-family: inherit;
  transition: all 0.2s;
}

.modal-input:focus {
  outline: none;
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

textarea.modal-input {
  resize: vertical;
  min-height: 80px;
}

.modal-preview {
  margin-bottom: 20px;
}

.modal-preview p {
  margin: 0 0 12px 0;
  font-size: 12px;
  font-weight: 600;
  color: #6b7280;
}

.preview-colors {
  display: flex;
  gap: 4px;
}

.preview-color {
  flex: 1;
  height: 40px;
  border-radius: 4px;
  border: 1px solid #d1d5db;
}

.colors-editor {
  margin-bottom: 20px;
}

.colors-editor p {
  margin: 0 0 12px 0;
  font-size: 12px;
  font-weight: 600;
  color: #6b7280;
}

.color-editor-item {
  display: flex;
  gap: 8px;
  margin-bottom: 8px;
}

.color-picker {
  width: 50px;
  height: 40px;
  border: 1px solid #d1d5db;
  border-radius: 4px;
  cursor: pointer;
}

.color-hex {
  flex: 1;
  padding: 8px 12px;
  border: 1px solid #d1d5db;
  border-radius: 4px;
  font-size: 12px;
  font-family: 'Courier New', monospace;
}

.color-hex:focus {
  outline: none;
  border-color: #667eea;
}

.btn-remove {
  padding: 8px 12px;
  background: #fee2e2;
  color: #991b1b;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 600;
  transition: all 0.2s;
}

.btn-remove:hover {
  background: #fecaca;
}

.modal-actions {
  display: flex;
  gap: 8px;
}

.btn-primary,
.btn-secondary {
  flex: 1;
  padding: 12px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 600;
  font-size: 14px;
  transition: all 0.2s;
}

.btn-primary {
  background: #667eea;
  color: white;
}

.btn-primary:hover {
  background: #5568d3;
}

.btn-secondary {
  background: #f3f4f6;
  color: #1f2937;
  border: 1px solid #d1d5db;
}

.btn-secondary:hover {
  background: #e5e7eb;
}

/* Коллекции выбор */
.collections-select-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 20px;
}

.collection-checkbox {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  padding: 8px 12px;
  border-radius: 6px;
  transition: all 0.2s;
}

.collection-checkbox:hover {
  background: #f3f4f6;
}

.collection-checkbox input[type="checkbox"] {
  cursor: pointer;
  width: 18px;
  height: 18px;
}

.collection-checkbox span {
  font-size: 14px;
  font-weight: 500;
  color: #1f2937;
}

/* Просмотр коллекции */
.collection-palettes-view {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  gap: 12px;
  margin-bottom: 20px;
}

.palette-mini {
  position: relative;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  overflow: hidden;
  transition: all 0.2s;
}

.palette-mini:hover {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.palette-colors-mini {
  display: flex;
  height: 50px;
}

.color-cell-mini {
  flex: 1;
  border-right: 1px solid rgba(255, 255, 255, 0.2);
}

.color-cell-mini:last-child {
  border-right: none;
}

.palette-name-mini {
  padding: 6px 8px;
  margin: 0;
  font-size: 11px;
  font-weight: 600;
  color: #1f2937;
  text-align: center;
  background: #f9fafb;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.btn-remove-small {
  position: absolute;
  top: 2px;
  right: 2px;
  width: 20px;
  height: 20px;
  padding: 0;
  background: rgba(255, 255, 255, 0.9);
  border: none;
  border-radius: 3px;
  cursor: pointer;
  font-size: 12px;
  color: #991b1b;
  transition: all 0.2s;
  opacity: 0;
}

.palette-mini:hover .btn-remove-small {
  opacity: 1;
}

.btn-remove-small:hover {
  background: #fee2e2;
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@media (max-width: 768px) {
  .library-header {
    flex-direction: column;
    align-items: flex-start;
  }

  .palettes-grid,
  .collections-grid {
    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  }

  .modal {
    padding: 16px;
  }

  .filter-tabs {
    flex-direction: column;
  }

  .filter-btn {
    width: 100%;
  }
}
</style>
