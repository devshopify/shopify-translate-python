import { genID } from '@/lib/utils';
import { produce } from 'immer';
import { parse } from 'jsonc-parser';
import _ from 'lodash';
import type { RootState, SliceCreator } from '../model';

export type TranslationSlice = Pick<
  RootState,
  | 'uniqueId'
  | 'originJSON'
  | 'setOriginJSON'
  | 'translatedJSON'
  | 'setTranslate'
  | 'resetTranslate'
  | 'pathProperties'
  | 'setPathFiltered'
  | 'togglePathEditing'
  | 'togglePathChecked'
  | 'setPathMappingData'
  | 'removeAllTranslation'
  | 'jsonSearchValue'
  | 'toggleShowHiddenPaths'
  | 'setJsonSearchValue'
  | 'showHiddenPaths'
  | 'togglePathHidden'
  | 'filterdKeys'
  | 'setFilterdKeys'
  | 'translationCheckMapping'
  | 'setTranslationCheckMapping'
  | 'translateModes'
  | 'setTranslateModes'
>;

export const createTranslationSlice: SliceCreator<TranslationSlice> = (
  set
) => ({
  setOriginJSON: (str: string) => {
    try {
      const json = parse(str);
      set(
        produce<RootState>((s) => {
          s.uniqueId = genID();
          s.originJSON = json;
          s.translatedJSON = structuredClone(json);
          s.pathProperties = {};
        })
      );
    } catch (e) {
      console.error(e);
    }
  },
  setTranslate: (path, value) => {
    set(
      produce<RootState>((s) => {
        if (!s.translatedJSON) return;
        _.set(s.translatedJSON, path, value);
      })
    );
  },
  pathProperties: {},
  setPathFiltered: (filtered: Record<string, boolean>) => {
    set(
      produce<RootState>((s) => {
        Object.entries(filtered).forEach(([path, value]) => {
          if (!s.pathProperties[path]) {
            s.pathProperties[path] = {
              filtered: value,
            };
          } else {
            s.pathProperties[path].filtered = value;
          }
        });
      })
    );
  },
  toggleShowHiddenPaths: () => {
    set(
      produce<RootState>((s) => {
        s.showHiddenPaths = !s.showHiddenPaths;
      })
    );
  },
  togglePathEditing: (path: string) => {
    set(
      produce<RootState>((s) => {
        if (!s.pathProperties[path]) {
          s.pathProperties[path] = { isEditing: true };
        } else {
          s.pathProperties[path].isEditing = !s.pathProperties[path].isEditing;
        }
      })
    );
  },
  togglePathChecked: (path: string) => {
    set(
      produce<RootState>((s) => {
        if (!s.pathProperties[path]) {
          s.pathProperties[path] = { checked: true };
        } else {
          s.pathProperties[path].checked = !s.pathProperties[path].checked;
        }
      })
    );
  },
  setPathMappingData(path, data) {
    set(
      produce<RootState>((s) => {
        if (data) {
          if (!s.pathProperties[path]) {
            s.pathProperties[path] = { ...data };
          } else {
            s.pathProperties[path] = {
              ...s.pathProperties[path],
              ...data,
            };
          }
        } else {
          delete s.pathProperties[path].confidence;
          delete s.pathProperties[path].mappingIds;
        }
      })
    );
  },
  resetTranslate: () => {
    set(
      produce<RootState>((s) => {
        s.translatedJSON = JSON.parse(JSON.stringify(s.originJSON));
        Object.keys(s.pathProperties).forEach((path) => {
          s.pathProperties[path] = {
            ...s.pathProperties[path],
            checked: false,
            confidence: undefined,
            mappingIds: undefined,
          };
        });
      })
    );
  },
  removeAllTranslation() {
    set(
      produce<RootState>((s) => {
        s.translatedJSON = undefined;
        s.originJSON = undefined;
        s.pathProperties = {};
      })
    );
  },
  jsonSearchValue: '',
  setJsonSearchValue: (value: string) => {
    set(
      produce<RootState>((s) => {
        s.jsonSearchValue = value;
      })
    );
  },
  showHiddenPaths: false,
  togglePathHidden: (path: string) => {
    set(
      produce<RootState>((s) => {
        if (!s.pathProperties[path]) {
          s.pathProperties[path] = {
            hidden: true,
          };
        } else {
          s.pathProperties[path].hidden = !s.pathProperties[path].hidden;
        }
      })
    );
  },
  filterdKeys: [],
  setFilterdKeys: (keys: string[]) => {
    set(
      produce<RootState>((s) => {
        s.filterdKeys = keys;
      })
    );
  },
  translationCheckMapping: false,
  setTranslationCheckMapping: (mappingIds) => {
    set(
      produce<RootState>((s) => {
        s.translationCheckMapping = mappingIds;
      })
    );
  },
  translateModes: 'batch',
  setTranslateModes: (mode: 'serial' | 'batch') => {
    set(
      produce<RootState>((s) => {
        s.translateModes = mode;
      })
    );
  },
});
