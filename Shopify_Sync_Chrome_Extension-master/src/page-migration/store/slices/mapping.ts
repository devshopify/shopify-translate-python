import { genID } from '@/lib/utils';
import { produce } from 'immer';
import type { RootState, SliceCreator, TranslationUnit } from '../model';

export type MappingSlice = Pick<
  RootState,
  | 'languages'
  | 'setSelectedLanguage'
  | 'removeSelectedLanguage'
  | 'mappingTranslations'
  | 'setStructure'
  | 'addStructure'
  | 'removeStructure'
  | 'setMapping'
  | 'setOriginalMappingText'
  | 'setMappingTranslationText'
  | 'toggleMappingChecked'
  | 'toggleStructureItemChecked'
  | 'removeAllMapping'
  | 'mappingSearchValue'
  | 'setMappingSearchValue'
>;

export const createMappingSlice: SliceCreator<MappingSlice> = (set) => ({
  setSelectedLanguage: (language) => {
    set(
      produce<RootState>((s) => {
        s.languages = s.languages?.map((l) => ({
          ...l,
          selected: l.name === language,
        }));
      })
    );
  },
  removeSelectedLanguage: () => {
    set(
      produce<RootState>((s) => {
        const selectedLanguage = s.languages?.find((l) => l.selected)?.name;
        s.languages = s.languages?.filter((l) => l.name !== selectedLanguage);
        if (s.languages && s.languages[0]) {
          s.languages[0].selected = true;
        }
        s.mappingTranslations = s.mappingTranslations?.map((t) => {
          if (t.translations[selectedLanguage || '']) {
            delete t.translations[selectedLanguage || ''];
          }
          return t;
        });
      })
    );
  },
  setStructure: (structure) => {
    set(
      produce<RootState>((s) => {
        s.mappingTranslations = structure.items.map((item) => ({
          id: genID(),
          checked: false,
          source: item.source,
          translations: {},
        }));
      })
    );
  },
  addStructure: (afterId?: string) => {
    set(
      produce<RootState>((s) => {
        if (!s.mappingTranslations) return;

        const index = s.mappingTranslations.findIndex((t) => t.id === afterId);

        const translation = (s.languages || []).reduce(
          (acc, cur) => {
            acc[cur.name] = {
              text: '',
              checked: false,
            };
            return acc;
          },
          {} as TranslationUnit['translations']
        );

        const newItem: TranslationUnit = {
          id: genID(),
          checked: false,
          source: '',
          translations: translation,
        };

        if (index !== -1) {
          s.mappingTranslations.splice(index + 1, 0, newItem);
        } else {
          s.mappingTranslations.push(newItem);
        }
      })
    );
  },
  removeStructure: (id: string) => {
    set(
      produce<RootState>((s) => {
        s.mappingTranslations = s.mappingTranslations?.filter((t) => t.id !== id);
      })
    );
  },
  setMapping: (language, mappings) => {
    set(
      produce<RootState>((s) => {
        if (!s.languages?.find((l) => l.name === language)) {
          s.languages = (s.languages || [])
            .map((l) => ({
              ...l,
              selected: false,
            }))
            .concat({
              name: language,
              selected: true,
            });
        }

        s.mappingTranslations = s.mappingTranslations?.map((t) => {
          if (mappings) {
            const m = mappings.items.find((m) => m.id === t.id);
            if (m) {
              return {
                ...t,
                translations: {
                  ...t.translations,
                  [language]: {
                    text: m.translation,
                    checked: false,
                  },
                },
              };
            }
            return t;
          }

          if (t.translations?.[language]) {
            return t;
          }

          return {
            ...t,
            translations: {
              ...t.translations,
              [language]: {
                text: '',
                checked: false,
              },
            },
          };
        });
      })
    );
  },
  removeAllMapping: () => {
    set(
      produce<RootState>((s) => {
        s.languages = [];
        s.mappingTranslations = [];
      })
    );
  },
  setOriginalMappingText: (id, text) => {
    set(
      produce<RootState>((s) => {
        const item = s.mappingTranslations?.find((t) => t.id === id);
        if (item) {
          item.source = text;
        }
      })
    );
  },
  setMappingTranslationText: (id, language, text) => {
    set(
      produce<RootState>((s) => {
        const item = s.mappingTranslations?.find((t) => t.id === id);
        if (item) {
          if (item.translations[language]) {
            item.translations[language].text = text;
          }
        }
      })
    );
  },
  toggleMappingChecked: (id, language) => {
    set(
      produce<RootState>((s) => {
        const item = s.mappingTranslations?.find((t) => t.id === id);
        if (item && item.translations[language]) {
          item.translations[language].checked = !item.translations[language].checked;
        }
      })
    );
  },
  toggleStructureItemChecked: (id) => {
    set(
      produce<RootState>((s) => {
        const item = s.mappingTranslations?.find((t) => t.id === id);
        if (item) {
          item.checked = !item.checked;
        }
      })
    );
  },
  setMappingSearchValue: (value) => {
    set(
      produce<RootState>((s) => {
        s.mappingSearchValue = value;
      })
    );
  },
});
