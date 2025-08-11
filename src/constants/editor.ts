// Editor configuration constants
export const EDITOR_CONFIG = {
  NAMESPACE: "LexicalTextEditor",
  AUTO_FOCUS: true,
} as const;

// Image constraints
export const IMAGE_CONSTRAINTS = {
  MAX_WIDTH: 800,
  MAX_HEIGHT: 600,
  MIN_WIDTH: 100,
  MIN_HEIGHT: 100,
  DEFAULT_MAX_WIDTH: 500,
} as const;

// Debounce delays
export const DEBOUNCE_DELAYS = {
  TITLE_UPDATE: 300,
  AUTO_SAVE: 2000,
} as const;

// Table constraints
export const TABLE_CONSTRAINTS = {
  MAX_ROWS: 6,
  MAX_COLUMNS: 6,
  DEFAULT_ROWS: 2,
  DEFAULT_COLUMNS: 2,
} as const;

// Theme constants
export const THEME_KEYS = {
  STORAGE_KEY: "theme",
  LIGHT: "light",
  DARK: "dark",
} as const;

// Animation durations
export const ANIMATION_DURATIONS = {
  FAST: 150,
  MEDIUM: 250,
  SLOW: 350,
} as const;

// Supported image formats
export const SUPPORTED_IMAGE_FORMATS = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/gif",
  "image/webp",
] as const;

// File size limits
export const FILE_LIMITS = {
  MAX_IMAGE_SIZE: 10 * 1024 * 1024, // 10MB
} as const;
