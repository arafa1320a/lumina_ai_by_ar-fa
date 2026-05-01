export interface Transformation {
  id: string;
  originalImage: string;
  editedImage: string;
  prompt: string;
  timestamp: number;
}

export interface StylePreset {
  id: string;
  name: string;
  prompt: string;
  previewUrl: string;
}

export enum AppTheme {
  LIGHT = 'light',
  DARK = 'dark',
}
