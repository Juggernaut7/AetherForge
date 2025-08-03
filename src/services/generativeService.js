// Generative AI service for creating color palettes based on mood parameters
// This simulates AI-powered color generation entirely on the frontend

// Color theory constants
const COLOR_WHEEL = {
  red: 0,
  orange: 30,
  yellow: 60,
  green: 120,
  cyan: 180,
  blue: 240,
  purple: 270,
  magenta: 300,
};

// Theme-based color biases
const THEME_COLORS = {
  Nature: {
    primary: [120, 180], // Greens to cyans
    secondary: [30, 60], // Oranges to yellows
    accent: [0, 30], // Reds to oranges
  },
  Tech: {
    primary: [240, 270], // Blues to purples
    secondary: [180, 240], // Cyans to blues
    accent: [300, 330], // Magentas
  },
  Vintage: {
    primary: [30, 60], // Oranges to yellows
    secondary: [0, 30], // Reds to oranges
    accent: [270, 300], // Purples to magentas
  },
  Futuristic: {
    primary: [180, 240], // Cyans to blues
    secondary: [300, 330], // Magentas
    accent: [120, 180], // Greens to cyans
  },
};

// Utility functions for color manipulation
const hslToHex = (h, s, l) => {
  h /= 360;
  s /= 100;
  l /= 100;

  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs((h * 6) % 2 - 1));
  const m = l - c / 2;
  let r = 0, g = 0, b = 0;

  if (0 <= h && h < 1/6) {
    r = c; g = x; b = 0;
  } else if (1/6 <= h && h < 2/6) {
    r = x; g = c; b = 0;
  } else if (2/6 <= h && h < 3/6) {
    r = 0; g = c; b = x;
  } else if (3/6 <= h && h < 4/6) {
    r = 0; g = x; b = c;
  } else if (4/6 <= h && h < 5/6) {
    r = x; g = 0; b = c;
  } else if (5/6 <= h && h < 1) {
    r = c; g = 0; b = x;
  }

  const rHex = Math.round((r + m) * 255).toString(16).padStart(2, '0');
  const gHex = Math.round((g + m) * 255).toString(16).padStart(2, '0');
  const bHex = Math.round((b + m) * 255).toString(16).padStart(2, '0');

  return `#${rHex}${gHex}${bHex}`;
};

const generateHue = (baseHue, variance = 30) => {
  const minHue = Math.max(0, baseHue - variance);
  const maxHue = Math.min(360, baseHue + variance);
  return Math.random() * (maxHue - minHue) + minHue;
};

const generateSaturation = (energy, baseSaturation = 60) => {
  // Higher energy = higher saturation
  const energyFactor = energy / 100;
  const minSat = Math.max(20, baseSaturation - 30);
  const maxSat = Math.min(100, baseSaturation + 40);
  return minSat + (maxSat - minSat) * energyFactor;
};

const generateLightness = (energy, baseLightness = 50) => {
  // Higher energy = more contrast (lower lightness for darker colors, higher for lighter)
  const energyFactor = energy / 100;
  const variance = 20;
  const minLight = Math.max(10, baseLightness - variance);
  const maxLight = Math.min(90, baseLightness + variance);
  
  // Create more contrast with energy
  if (energyFactor > 0.7) {
    return minLight + (maxLight - minLight) * Math.random() * 0.6;
  } else {
    return minLight + (maxLight - minLight) * (0.4 + Math.random() * 0.6);
  }
};

// Main palette generation function
export const generatePalette = (moodParams, keywords = '') => {
  const { energy, temperature, theme } = moodParams;
  
  // Get theme-based color ranges
  const themeColors = THEME_COLORS[theme] || THEME_COLORS.Nature;
  
  // Generate primary color
  const primaryHue = generateHue(
    themeColors.primary[0] + (themeColors.primary[1] - themeColors.primary[0]) * Math.random()
  );
  const primarySaturation = generateSaturation(energy, 70);
  const primaryLightness = generateLightness(energy, 45);
  const primaryColor = hslToHex(primaryHue, primarySaturation, primaryLightness);
  
  // Generate secondary color (complementary or analogous)
  const secondaryHue = generateHue(
    themeColors.secondary[0] + (themeColors.secondary[1] - themeColors.secondary[0]) * Math.random()
  );
  const secondarySaturation = generateSaturation(energy, 60);
  const secondaryLightness = generateLightness(energy, 55);
  const secondaryColor = hslToHex(secondaryHue, secondarySaturation, secondaryLightness);
  
  // Generate accent color
  const accentHue = generateHue(
    themeColors.accent[0] + (themeColors.accent[1] - themeColors.accent[0]) * Math.random()
  );
  const accentSaturation = generateSaturation(Math.min(100, energy + 20), 80);
  const accentLightness = generateLightness(energy, 60);
  const accentColor = hslToHex(accentHue, accentSaturation, accentLightness);
  
  // Generate neutral colors
  const neutralColors = generateNeutralColors(energy, temperature, theme);
  
  return {
    primaryColor,
    secondaryColor,
    accentColor,
    neutralColors,
  };
};

// Generate neutral colors based on mood
const generateNeutralColors = (energy, temperature, theme) => {
  const neutrals = [];
  
  // Base neutral hue influenced by temperature
  let baseHue = 0; // Default to grayscale
  if (temperature > 70) {
    baseHue = 30; // Warm neutrals (browns)
  } else if (temperature < 30) {
    baseHue = 200; // Cool neutrals (blues)
  }
  
  // Generate 5 neutral colors with varying lightness
  const lightnessValues = [95, 85, 70, 45, 25]; // Light to dark
  
  lightnessValues.forEach((lightness, index) => {
    // Vary saturation based on energy and position
    const saturation = Math.max(0, 15 - index * 2 + (energy / 100) * 10);
    
    // Add slight hue variation
    const hue = baseHue + (Math.random() - 0.5) * 20;
    
    neutrals.push(hslToHex(hue, saturation, lightness));
  });
  
  return neutrals;
};

// Generate CSS variables string
export const generateCSSVariables = (palette) => {
  const { primaryColor, secondaryColor, accentColor, neutralColors } = palette;
  
  return `/* Aetherial Canvas Generated Palette */
:root {
  --brand-primary: ${primaryColor};
  --brand-secondary: ${secondaryColor};
  --brand-accent: ${accentColor};
  --neutral-50: ${neutralColors[0]};
  --neutral-100: ${neutralColors[1]};
  --neutral-200: ${neutralColors[2]};
  --neutral-300: ${neutralColors[3]};
  --neutral-400: ${neutralColors[4]};
}`;
};

// Analyze mood from keywords (simple keyword analysis)
export const analyzeKeywords = (keywords) => {
  const words = keywords.toLowerCase().split(' ');
  let energyBonus = 0;
  let temperatureBonus = 0;
  
  // Energy keywords
  const highEnergyWords = ['vibrant', 'dynamic', 'energetic', 'bold', 'bright', 'loud'];
  const lowEnergyWords = ['calm', 'peaceful', 'soft', 'muted', 'quiet', 'gentle'];
  
  // Temperature keywords
  const warmWords = ['warm', 'golden', 'sunset', 'fire', 'orange', 'red'];
  const coolWords = ['cool', 'blue', 'icy', 'winter', 'ocean', 'sky'];
  
  words.forEach(word => {
    if (highEnergyWords.includes(word)) energyBonus += 20;
    if (lowEnergyWords.includes(word)) energyBonus -= 20;
    if (warmWords.includes(word)) temperatureBonus += 20;
    if (coolWords.includes(word)) temperatureBonus -= 20;
  });
  
  return { energyBonus, temperatureBonus };
}; 