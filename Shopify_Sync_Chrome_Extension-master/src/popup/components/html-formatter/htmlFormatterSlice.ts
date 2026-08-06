import type { RootState, SliceCreator } from '../../store/model';
import { produce } from 'immer';

interface HtmlFormatterData {
  key: string;
  value: string;
}

export interface HtmlFormatterActions {
  htmlFormatterKeyUpdate: (d: string) => void;
  htmlFormatterValueUpdate: (d: string) => void;
}

export type HtmlFormatterSlice = {
  htmlFormatter: {
    data: HtmlFormatterData;
  };
} & HtmlFormatterActions;

export const createHtmlFormatterSlice: SliceCreator<HtmlFormatterSlice> = (
  set
) => ({
  htmlFormatter: {
    data: {
      key: '',
      value: '',
    },
  },
  htmlFormatterKeyUpdate(d) {
    set(
      produce<RootState>((s) => {
        s.htmlFormatter.data.key = d;
      })
    );
  },
  htmlFormatterValueUpdate(d) {
    set(
      produce<RootState>((s) => {
        s.htmlFormatter.data.value = d;
      })
    );
  },
});
