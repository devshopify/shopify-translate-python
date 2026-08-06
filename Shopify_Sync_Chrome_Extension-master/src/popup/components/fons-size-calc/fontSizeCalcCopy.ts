import type { FontSize } from './fontSizeCalcSlice';
import { copy } from '@/lib/utils';

const useFontSizeCalcCopy = (data: FontSize) => {
  const { screenMinWidth, screenMaxWidth, fontMinSize, fontMaxSize } = data;
  const text = calcvw(fontMinSize, fontMaxSize, screenMinWidth, screenMaxWidth);
  if (!text) {
    const info = '数值不能为0';
    return {
      text: info,
      fullText: info,
      copy: () => {
        copy('error', info);
      },
    };
  }
  return {
    text: text,
    fullText: `font-size: ${text};`,
    copy: (t?: string) => {
      copy('success', t || text);
    },
  };
};

function calcvw(
  min: number,
  max: number,
  minW: number,
  maxW: number
): string | null {
  if (!min || !max || !minW || !maxW) {
    return null;
  }
  const result = (min / minW + max / maxW) / 2;
  return `clamp(${min}px, ${Math.round(result * 1000000) / 10000}vw, ${max}px)`;
}

export default useFontSizeCalcCopy;
