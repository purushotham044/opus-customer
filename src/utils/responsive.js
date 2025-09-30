import { Dimensions, PixelRatio } from 'react-native';

const { width, height } = Dimensions.get('window');

// Base sizes from iPhone 14/15 reference width
const BASE_WIDTH = 390; // iPhone 14/15 logical width
const BASE_HEIGHT = 844;

export const scale = (size) => Math.round((width / BASE_WIDTH) * size);
export const verticalScale = (size) => Math.round((height / BASE_HEIGHT) * size);
export const moderateScale = (size, factor = 0.5) => {
  return Math.round(size + (scale(size) - size) * factor);
};

export const responsiveFont = (size) => {
  const newSize = scale(size);
  return PixelRatio.roundToNearestPixel(newSize);
};


