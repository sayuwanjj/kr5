export const generateRandomColor = () => {
  const letters = '0123456789ABCDEF'
  let color = '#'
  for (let i = 0; i < 6; i++) {
    color += letters[Math.floor(Math.random() * 16)]
  }
  return color
}

export const hexToRgb = (hex) => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : { r: 0, g: 0, b: 0 }
}

export const rgbToHex = (r, g, b) => {
  return (
    '#' +
    [r, g, b]
      .map((x) => {
        const hex = x.toString(16)
        return hex.length === 1 ? '0' + hex : hex
      })
      .join('')
      .toUpperCase()
  )
}

export const rgbToString = (rgb) => {
  return `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`
}

export const hexToHsl = (hex) => {
  const rgb = hexToRgb(hex)
  let r = rgb.r / 255
  let g = rgb.g / 255
  let b = rgb.b / 255

  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  let h,
    s,
    l = (max + min) / 2

  if (max === min) {
    h = s = 0
  } else {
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

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  }
}

export const hslToHex = (h, s, l) => {
  s /= 100
  l /= 100
  const k = (n) => (n + h / 30) % 12
  const a = s * Math.min(l, 1 - l)
  const f = (n) =>
    l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)))
  return rgbToHex(
    Math.round(255 * f(0)),
    Math.round(255 * f(8)),
    Math.round(255 * f(4))
  )
}

export const generateHarmoniousPalette = (baseColor = null, count = 5) => {
  const base = baseColor || generateRandomColor()
  const hsl = hexToHsl(base)
  const palette = [base]

  const hueStep = 360 / count

  for (let i = 1; i < count; i++) {
    const newHue = (hsl.h + hueStep * i) % 360
    const newColor = hslToHex(newHue, hsl.s, hsl.l)
    palette.push(newColor)
  }

  return palette
}

export const generateAnalogousPalette = (baseColor, count = 5) => {
  const hsl = hexToHsl(baseColor)
  const palette = []
  const angleOffset = 30

  for (let i = -Math.floor(count / 2); i <= Math.floor(count / 2); i++) {
    const newHue = (hsl.h + angleOffset * i + 360) % 360
    palette.push(hslToHex(newHue, hsl.s, hsl.l))
  }

  return palette.slice(0, count)
}

export const generateMonochromaticPalette = (baseColor, count = 5) => {
  const hsl = hexToHsl(baseColor)
  const palette = []
  const lightnessStep = 100 / (count + 1)

  for (let i = 1; i <= count; i++) {
    const newLightness = lightnessStep * i
    palette.push(hslToHex(hsl.h, hsl.s, newLightness))
  }

  return palette
}

export const generateTriadPalette = (baseColor) => {
  const hsl = hexToHsl(baseColor)
  const palette = [baseColor]

  for (let i = 1; i < 3; i++) {
    const newHue = (hsl.h + 120 * i) % 360
    palette.push(hslToHex(newHue, hsl.s, hsl.l))
  }

  return palette
}

export const generateComplementaryPalette = (baseColor, count = 5) => {
  const hsl = hexToHsl(baseColor)
  const palette = [baseColor]
  const complementary = (hsl.h + 180) % 360

  for (let i = 1; i < count; i++) {
    const t = i / (count - 1)
    const newHue = hsl.h + (complementary - hsl.h) * t
    palette.push(hslToHex(newHue, hsl.s, hsl.l))
  }

  return palette
}

// ПРАВИЛЬНАЯ ФУНКЦИЯ - Генерация палитры ПО настроению
export const generateMoodPalette = (mood, count = 5) => {
  // Характеристики для каждого настроения
  const moodCharacteristics = {
    calm: {
      baseHue: Math.random() * 360, // Случайный начальный оттенок
      saturation: 40 + Math.random() * 20, // 40-60% насыщенность
      lightness: 60 + Math.random() * 20, // 60-80% светлота (светлые, спокойные)
    },
    energetic: {
      baseHue: Math.random() * 360,
      saturation: 80 + Math.random() * 20, // 80-100% насыщенность (яркие)
      lightness: 50 + Math.random() * 20, // 50-70% светлота
    },
    professional: {
      baseHue: Math.random() * 360,
      saturation: 30 + Math.random() * 15, // 30-45% насыщенность (приглушённые)
      lightness: 40 + Math.random() * 30, // 40-70% светлота (разнообразие)
    },
    creative: {
      baseHue: Math.random() * 360,
      saturation: 70 + Math.random() * 30, // 70-100% насыщенность (яркие и сложные)
      lightness: 45 + Math.random() * 25, // 45-70% светлота
    },
    warm: {
      baseHue: 15 + Math.random() * 45, // Оранжевые/красные оттенки (15-60 градусов)
      saturation: 70 + Math.random() * 30, // 70-100% насыщенность
      lightness: 50 + Math.random() * 25, // 50-75% светлота
    },
  }

  const mood_data = moodCharacteristics[mood] || moodCharacteristics.professional
  const palette = []

  // Генерируем палитру с характеристиками настроения
  for (let i = 0; i < count; i++) {
    const hueVariation = (Math.random() - 0.5) * 60 // ±30 градусов от базового
    const h = (mood_data.baseHue + hueVariation + 360) % 360
    
    const satVariation = (Math.random() - 0.5) * 20 // ±10% от базовой насыщенности
    const s = Math.max(10, Math.min(100, mood_data.saturation + satVariation))
    
    const lightVariation = (Math.random() - 0.5) * 20 // ±10% от базовой светлоты
    const l = Math.max(20, Math.min(90, mood_data.lightness + lightVariation))

    const color = hslToHex(h, s, l)
    palette.push(color)
  }

  return palette
}
