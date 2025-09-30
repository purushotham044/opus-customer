import { colors } from './colors';

export const spacing = (n: number) => n;
export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 22,
};

export const theme = { colors, spacing, radius };

export type Theme = typeof theme;
export default theme;
