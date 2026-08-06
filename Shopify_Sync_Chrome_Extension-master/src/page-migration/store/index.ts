import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { RootState } from './model';
import { createCommonSlice } from './slices/common';
import { createLLMSlice } from './slices/llm';
import { createMappingSlice } from './slices/mapping';
import { createMigrationSlice } from './slices/migration';
import { createProjectManagerSlice } from './slices/projectManager';
import { createTranslationSlice } from './slices/translation';

export const useStore = create<RootState>()(
  persist(
    (set, get, api) => ({
      ...createCommonSlice(set, get, api),
      ...createProjectManagerSlice(set, get, api),
      ...createMigrationSlice(set, get, api),
      ...createLLMSlice(set, get, api),
      ...createTranslationSlice(set, get, api),
      ...createMappingSlice(set, get, api),
    }),
    {
      name: 'PageMigration',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
