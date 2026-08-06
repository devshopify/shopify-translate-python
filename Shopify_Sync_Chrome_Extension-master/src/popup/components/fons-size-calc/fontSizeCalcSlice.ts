import { produce } from 'immer';
import type { RootState, SliceCreator } from '../../store/model';
import { genID } from '@/lib/utils';

export interface FontSize {
  id: string;
  status: string;
  screenMinWidth: number;
  screenMaxWidth: number;
  fontMinSize: number;
  fontMaxSize: number;
}

export type FontSizeState = Array<FontSize>;

export interface FontSizeCalcActions {
  fontSizeCalcUpdate: (
    id: string,
    key: keyof Omit<FontSize, 'id' | 'status'>,
    value: string
  ) => void;
  fontSizeCalcAdd: () => void;
  fontSizeCalcRemove: (id: string) => void;
  fontSizeCalcEdit: (id: string) => void;
  fontSizeCalcExitEdit: () => void;
}

export type FontSizeCalcSlice = {
  fontSizeCalc: {
    data: FontSizeState;
    isEditing: boolean;
  };
} & FontSizeCalcActions;

export const FONTSIZE_KEYS: Record<
  keyof Omit<FontSize, 'id' | 'status'>,
  {
    key: string;
    placeholder: string;
    label: string;
    showInPreview?: boolean;
  }
> = {
  screenMinWidth: {
    key: 'screenMinWidth',
    placeholder: '',
    label: '最小屏幕宽度',
  },
  screenMaxWidth: {
    key: 'screenMaxWidth',
    placeholder: '',
    label: '最大屏幕宽度',
  },
  fontMinSize: {
    key: 'fontMinSize',
    placeholder: '',
    label: '最小字体大小',
    showInPreview: true,
  },
  fontMaxSize: {
    key: 'fontMaxSize',
    placeholder: '',
    label: '最大字体大小',
    showInPreview: true,
  },
};

export const createFontSizeCalcSlice: SliceCreator<FontSizeCalcSlice> = (
  set
) => ({
  fontSizeCalc: {
    data: [],
    isEditing: false,
  },

  fontSizeCalcUpdate(id, key, value) {
    set(
      produce<RootState>((s) => {
        const item = getFontSizeCalcById(s.fontSizeCalc.data, id);
        if (item && !isNaN(Number(value))) {
          item[key] = Number(value);
        }
      })
    );
  },

  fontSizeCalcAdd() {
    const id = genID();

    const defaultStore = {
      id: id,
      status: 'edit',
      screenMinWidth: 0,
      screenMaxWidth: 0,
      fontMinSize: 0,
      fontMaxSize: 0,
    };
    set(
      produce<RootState>((s) => {
        s.fontSizeCalc.data.push(defaultStore);
        s.fontSizeCalc.isEditing = true;
      })
    );
  },

  fontSizeCalcRemove(id) {
    set(
      produce<RootState>((s) => {
        s.fontSizeCalc.data = s.fontSizeCalc.data.filter(
          (item) => item.id !== id
        );
      })
    );
  },

  fontSizeCalcEdit(id) {
    set(
      produce<RootState>((s) => {
        const item = s.fontSizeCalc.data.find((d) => d.id === id);
        if (item) {
          item.status = 'edit';
          s.fontSizeCalc.isEditing = true;
        }
      })
    );
  },

  fontSizeCalcExitEdit() {
    set(
      produce<RootState>((s) => {
        s.fontSizeCalc.data.forEach((item) => {
          if (item.status === 'edit') {
            item.status = 'show';
          }
        });
        s.fontSizeCalc.isEditing = false;
      })
    );
  },
});

export function getFontSizeCalcById(data: FontSizeState, id: string) {
  return data.find((item) => item.id === id);
}
