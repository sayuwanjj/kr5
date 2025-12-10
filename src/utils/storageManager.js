export const storageManager = {
  savePalette(palette, name = null) {
    const palettes = JSON.parse(localStorage.getItem('savedPalettes') || '[]')
    const newPalette = {
      id: Date.now(),
      colors: palette,
      createdAt: new Date().toISOString(),
      name: name || `Palette ${palettes.length + 1}`,
      tags: [],
      isFavorite: false,
    }
    palettes.push(newPalette)
    localStorage.setItem('savedPalettes', JSON.stringify(palettes))
    return newPalette
  },

  getPalettes() {
    return JSON.parse(localStorage.getItem('savedPalettes') || '[]')
  },

  deletePalette(id) {
    const palettes = this.getPalettes()
    const filtered = palettes.filter((p) => p.id !== id)
    localStorage.setItem('savedPalettes', JSON.stringify(filtered))
  },

  updatePalette(id, updates) {
    const palettes = this.getPalettes()
    const index = palettes.findIndex((p) => p.id === id)
    if (index !== -1) {
      palettes[index] = { ...palettes[index], ...updates }
      localStorage.setItem('savedPalettes', JSON.stringify(palettes))
    }
    return palettes[index]
  },

  saveCurrentPalette(palette) {
    localStorage.setItem('currentPalette', JSON.stringify(palette))
  },

  getCurrentPalette() {
    return JSON.parse(localStorage.getItem('currentPalette') || '[]')
  },

  getFavoritePalettes() {
    return this.getPalettes().filter((p) => p.isFavorite)
  },

  toggleFavorite(id) {
    const palettes = this.getPalettes()
    const palette = palettes.find((p) => p.id === id)
    if (palette) {
      palette.isFavorite = !palette.isFavorite
      localStorage.setItem('savedPalettes', JSON.stringify(palettes))
    }
  },

  searchPalettes(query) {
    return this.getPalettes().filter(
      (p) =>
        p.name.toLowerCase().includes(query.toLowerCase()) ||
        p.tags.some((t) => t.toLowerCase().includes(query.toLowerCase()))
    )
  },
}
