import type { RootState, SliceCreator } from '../../store/model';
import { produce } from 'immer';

interface SectionData {
  name: string;
  data: string;
}

export interface SectionGeneratorActions {
  sectionGeneratorUpdate: (name: string, value: string) => void;
}

export type SectionGeneratorSlice = {
  sectionGenerator: {
    sections: Array<SectionData>;
  };
} & SectionGeneratorActions;

export const createSectionGeneratorSlice: SliceCreator<SectionGeneratorSlice> = (
  set
) => ({
  sectionGenerator: {
    sections: [
      {
        name: 'PackageList',
        data: '',
      },
    ],
  },
  sectionGeneratorUpdate(name, value) {
    set(
      produce<RootState>((s) => {
        const section = getSectionDataByName(s.sectionGenerator.sections, name);
        if (section) {
          section.data = value;
        } else {
          s.sectionGenerator.sections.push({
            name: name,
            data: value,
          });
        }
      })
    );
  },
});

export function getSectionDataByName(data: Array<SectionData>, name: string) {
  return data.find((i) => i.name === name);
}
