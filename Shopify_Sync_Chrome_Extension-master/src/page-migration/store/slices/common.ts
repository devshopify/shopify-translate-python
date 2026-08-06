import { produce } from 'immer';
import { TabValue, type RootState, type SliceCreator } from '../model';

export type CommonSlice = Pick<
  RootState,
  'tabValue' | 'setTabValue' | 'clipboard' | 'handleClipboardChange'
>;

export const createCommonSlice: SliceCreator<CommonSlice> = (set) => ({
  tabValue: TabValue.translate,
  setTabValue: (v) => {
    set(
      produce<RootState>((s) => {
        s.tabValue = v as keyof typeof TabValue;
      })
    );
  },
  handleClipboardChange: (value: string) => {
    set(
      produce<RootState>((s) => {
        s.clipboard = value;
      })
    );
  },
});
