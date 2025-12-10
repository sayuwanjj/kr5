import { computed } from 'vue';
import { hexToRgb, rgbToString, hexToHsl } from '../utils/colorHelpers';

export const useColorConversion = (color) => {
  const rgb = computed(() => hexToRgb(color.value));
  const rgbString = computed(() => rgbToString(rgb.value));
  const hsl = computed(() => hexToHsl(color.value));

  const getFormattedColor = (format) => {
    if (format === 'hex') return color.value;
    if (format === 'rgb') return rgbString.value;
    if (format === 'hsl') return `hsl(${hsl.value.h}, ${hsl.value.s}%, ${hsl.value.l}%)`;
    return color.value;
  };

  return {
    rgb,
    rgbString,
    hsl,
    getFormattedColor
  };
};
