import type { StateCreator } from 'zustand';
import type { StoreSlice } from '../components/stores/storeSlice';
import type { FontSizeCalcSlice } from '../components/fons-size-calc/fontSizeCalcSlice';
import type { SectionGeneratorSlice } from '../components/section-generator/sectionGeneratorSlice';
import type { HtmlFormatterSlice } from '../components/html-formatter/htmlFormatterSlice';

export const TabValue = {
  store: 'store',
  sectionGenerator: 'sectionGenerator',
  htmlFormatter: 'htmlFormatter',
  fontSizeCalc: 'fontSizeCalc',
  pageMigration: 'pageMigration',
  workFlow: 'workFlow',
} as const;

export type RootState = StoreSlice &
  FontSizeCalcSlice &
  SectionGeneratorSlice &
  HtmlFormatterSlice & {
    tabValue: keyof typeof TabValue;
    setTabValue: (v: string) => void;
  };

export type SliceCreator<SliceType> = StateCreator<
  RootState,
  [],
  [],
  SliceType
>;
