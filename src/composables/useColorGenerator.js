import { ref, computed } from 'vue'
import {
  generateHarmoniousPalette,
  generateAnalogousPalette,
  generateMonochromaticPalette,
  generateTriadPalette,
  generateComplementaryPalette,
  generateMoodPalette,
} from '../utils/colorHelpers.js'
import { storageManager } from '../utils/storageManager.js'

export const useColorGenerator = () => {
  const colors = ref([])
  const colorCount = ref(5)
  const format = ref('hex')
  const paletteType = ref('harmonic')
  const baseColor = ref('#667EEA')
  const mood = ref('professional')

  const generateNewPalette = () => {
    let newColors = []

    if (paletteType.value === 'harmonic') {
      newColors = generateHarmoniousPalette(baseColor.value, colorCount.value)
    } else if (paletteType.value === 'analogous') {
      newColors = generateAnalogousPalette(baseColor.value, colorCount.value)
    } else if (paletteType.value === 'monochromatic') {
      newColors = generateMonochromaticPalette(baseColor.value, colorCount.value)
    } else if (paletteType.value === 'triad') {
      newColors = generateTriadPalette(baseColor.value)
    } else if (paletteType.value === 'complementary') {
      newColors = generateComplementaryPalette(baseColor.value, colorCount.value)
    } else if (paletteType.value === 'mood') {
      newColors = generateMoodPalette(mood.value, colorCount.value)
    }

    return newColors
  }

  const generatePalette = () => {
    const newColors = generateNewPalette()
    colors.value = newColors
    storageManager.saveCurrentPalette(colors.value)
  }

  const generatePaletteWithPins = (pinnedIndices) => {
    const newColors = generateNewPalette()
    
    // Восстанавливаем только закреплённые цвета из старой палитры
    pinnedIndices.forEach((index) => {
      if (index < colors.value.length && index < newColors.length) {
        newColors[index] = colors.value[index]
      }
    })
    
    colors.value = newColors
    storageManager.saveCurrentPalette(colors.value)
  }

  const togglePin = (index) => {
    if (pinnedColors.value.has(index)) {
      pinnedColors.value.delete(index)
    } else {
      pinnedColors.value.add(index)
    }
  }

  const isPinned = (index) => {
    return pinnedColors.value.has(index)
  }

  const changeColorCount = (count) => {
    colorCount.value = count
  }

  const updateBaseColor = (color) => {
    baseColor.value = color
  }

  const initPalette = () => {
    const saved = storageManager.getCurrentPalette()
    if (saved.length > 0) {
      colors.value = saved
    } else {
      generatePalette()
    }
  }

  return {
    colors,
    colorCount,
    format,
    paletteType,
    baseColor,
    mood,
    generatePalette,
    generatePaletteWithPins,
    generateNewPalette,
    changeColorCount,
    updateBaseColor,
    initPalette,
  }
}
