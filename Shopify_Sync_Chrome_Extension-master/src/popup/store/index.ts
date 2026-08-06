import _ from 'lodash';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { TabValue, type RootState } from './model';
import { createStoreSlice } from '../components/stores/storeSlice';
import { createFontSizeCalcSlice } from '../components/fons-size-calc/fontSizeCalcSlice';
import { createSectionGeneratorSlice } from '../components/section-generator/sectionGeneratorSlice';
import { produce } from 'immer';
import { createHtmlFormatterSlice } from '../components/html-formatter/htmlFormatterSlice';

export const useStore = create<RootState>()(
  persist(
    (set, get, api) => {
      const storeSlice = createStoreSlice(set, get, api);
      const fontSizeCalcSlice = createFontSizeCalcSlice(set, get, api);
      const sectionGeneratorSlice = createSectionGeneratorSlice(set, get, api);
      const htmlFormatterSlice = createHtmlFormatterSlice(set, get, api);
      return {
        tabValue: TabValue.store,
        setTabValue: (v) => {
          set(
            produce<RootState>((s) => {
              if (v === TabValue.pageMigration || v === TabValue.workFlow) {
                return;
              }
              s.tabValue = v as keyof typeof TabValue;
            })
          );
        },
        ...storeSlice,
        ...fontSizeCalcSlice,
        ...sectionGeneratorSlice,
        ...htmlFormatterSlice,
      };
    },
    {
      name: 'Sainstore',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
