import { hexToRgb } from '../utils/colorHelpers.js';

export const useAccessibility = () => {
  const getLuminance = (hex) => {
    const rgb = hexToRgb(hex);
    const [r, g, b] = [rgb.r, rgb.g, rgb.b].map(x => {
      x = x / 255;
      return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };

  const getContrastRatio = (hex1, hex2) => {
    const l1 = getLuminance(hex1);
    const l2 = getLuminance(hex2);
    const lighter = Math.max(l1, l2);
    const darker = Math.min(l1, l2);
    return (lighter + 0.05) / (darker + 0.05);
  };

  const getWCAGLevel = (ratio) => {
    if (ratio >= 7) return 'AAA';
    if (ratio >= 4.5) return 'AA';
    return 'Fail';
  };

  const checkContrast = (hex1, hex2) => {
    const ratio = getContrastRatio(hex1, hex2);
    return {
      ratio: ratio.toFixed(2),
      level: getWCAGLevel(ratio),
      isAccessible: ratio >= 4.5
    };
  };

  const getAccessibleTextColor = (bgColor) => {
    const contrastWhite = getContrastRatio(bgColor, '#FFFFFF');
    const contrastBlack = getContrastRatio(bgColor, '#000000');
    return contrastWhite > contrastBlack ? '#FFFFFF' : '#000000';
  };

  return {
    checkContrast,
    getAccessibleTextColor,
    getContrastRatio,
    getWCAGLevel
  };
};
