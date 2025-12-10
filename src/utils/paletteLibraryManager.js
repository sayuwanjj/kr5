export class PaletteLibraryManager {
  constructor() {
    this.storageKey = 'palette-library'
    this.collectionKey = 'palette-collections'
    this.favoritesKey = 'palette-favorites'
  }

  // Сохранить палитру
  savePalette(colors, name, tags = []) {
    const palettes = this.getAllPalettes()
    
    const palette = {
      id: Date.now().toString(),
      name,
      colors,
      tags,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isFavorite: false,
    }

    palettes.push(palette)
    localStorage.setItem(this.storageKey, JSON.stringify(palettes))
    return palette
  }

  // Получить все палитры
  getAllPalettes() {
    const data = localStorage.getItem(this.storageKey)
    return data ? JSON.parse(data) : []
  }

  // Удалить палитру
  deletePalette(id) {
    const palettes = this.getAllPalettes()
    const filtered = palettes.filter(p => p.id !== id)
    localStorage.setItem(this.storageKey, JSON.stringify(filtered))
  }

  // Обновить палитру
  updatePalette(id, updates) {
    const palettes = this.getAllPalettes()
    const index = palettes.findIndex(p => p.id === id)
    
    if (index !== -1) {
      palettes[index] = {
        ...palettes[index],
        ...updates,
        updatedAt: new Date().toISOString(),
      }
      localStorage.setItem(this.storageKey, JSON.stringify(palettes))
      return palettes[index]
    }
    return null
  }

  // Поиск по названию и тегам
  search(query, filterTags = []) {
    const palettes = this.getAllPalettes()
    const lowerQuery = query.toLowerCase()

    return palettes.filter(palette => {
      const matchesName = palette.name.toLowerCase().includes(lowerQuery)
      const matchesTags = filterTags.length === 0 || 
        filterTags.some(tag => palette.tags.includes(tag))

      return matchesName && matchesTags
    })
  }

  // Избранные палитры
  toggleFavorite(id) {
    const palettes = this.getAllPalettes()
    const index = palettes.findIndex(p => p.id === id)
    
    if (index !== -1) {
      palettes[index].isFavorite = !palettes[index].isFavorite
      localStorage.setItem(this.storageKey, JSON.stringify(palettes))
      return palettes[index]
    }
    return null
  }

  getFavorites() {
    return this.getAllPalettes().filter(p => p.isFavorite)
  }

  // Коллекции (группы палитр)
  createCollection(name, description = '') {
    const collections = this.getAllCollections()
    
    const collection = {
      id: Date.now().toString(),
      name,
      description,
      paletteIds: [],
      createdAt: new Date().toISOString(),
    }

    collections.push(collection)
    localStorage.setItem(this.collectionKey, JSON.stringify(collections))
    return collection
  }

  getAllCollections() {
    const data = localStorage.getItem(this.collectionKey)
    return data ? JSON.parse(data) : []
  }

  deleteCollection(id) {
    const collections = this.getAllCollections()
    const filtered = collections.filter(c => c.id !== id)
    localStorage.setItem(this.collectionKey, JSON.stringify(filtered))
  }

  addPaletteToCollection(collectionId, paletteId) {
    const collections = this.getAllCollections()
    const collection = collections.find(c => c.id === collectionId)

    if (collection && !collection.paletteIds.includes(paletteId)) {
      collection.paletteIds.push(paletteId)
      localStorage.setItem(this.collectionKey, JSON.stringify(collections))
    }
    return collection
  }

  removePaletteFromCollection(collectionId, paletteId) {
    const collections = this.getAllCollections()
    const collection = collections.find(c => c.id === collectionId)

    if (collection) {
      collection.paletteIds = collection.paletteIds.filter(id => id !== paletteId)
      localStorage.setItem(this.collectionKey, JSON.stringify(collections))
    }
    return collection
  }

  getCollectionPalettes(collectionId) {
    const collections = this.getAllCollections()
    const collection = collections.find(c => c.id === collectionId)
    
    if (!collection) return []

    const allPalettes = this.getAllPalettes()
    return allPalettes.filter(p => collection.paletteIds.includes(p.id))
  }

  // Получить уникальные теги
  getAllTags() {
    const palettes = this.getAllPalettes()
    const tags = new Set()

    palettes.forEach(palette => {
      palette.tags.forEach(tag => tags.add(tag))
    })

    return Array.from(tags).sort()
  }

  // Экспорт палитры (JSON)
  exportPalette(id) {
    const palette = this.getAllPalettes().find(p => p.id === id)
    if (!palette) return null

    return JSON.stringify(palette, null, 2)
  }

  // Импорт палитры
  importPalette(jsonString) {
    try {
      const palette = JSON.parse(jsonString)
      const palettes = this.getAllPalettes()
      
      palette.id = Date.now().toString()
      palette.createdAt = new Date().toISOString()
      palette.updatedAt = new Date().toISOString()
      
      palettes.push(palette)
      localStorage.setItem(this.storageKey, JSON.stringify(palettes))
      return palette
    } catch (error) {
      console.error('Ошибка импорта:', error)
      return null
    }
  }
}

export const paletteLibrary = new PaletteLibraryManager()
