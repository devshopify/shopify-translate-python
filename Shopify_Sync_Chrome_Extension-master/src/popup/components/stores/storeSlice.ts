import type { RootState, SliceCreator } from '../../store/model';
import { genID, getBaseURL, getUrlParam } from '@/lib/utils';
import { produce } from 'immer';

export interface Sainstore {
  id: string;
  status: string;
  storeName?: string;
  themeId?: string;
  previewKey?: string;
  port?: string;
  previewType?: string;
  baseUrl?: string;
  shopifyDomain?: string;
  tapdUrl?: string;
  password?: string;
  archive?: boolean;
}

export type SainstoreKey = keyof Sainstore;

export type StoreInputKey = keyof Omit<
  Sainstore,
  'id' | 'status' | 'previewType' | 'archive'
>;

export type AllSainstores = Array<Sainstore>;

export interface StoreState {
  data: AllSainstores;
  searchValue: string;
  isEditing: boolean;
  isArchivedShow: boolean;
}

export interface StoreActions {
  storeUpdate: (id: string, key: StoreInputKey, value: string) => void;
  storeAdd: () => void;
  storeRemove: (id: string) => void;
  storeEdit: (id: string) => void;
  storeDuplicate: (id: string) => void;
  storeExitEdit: () => void;
  storeHandleSearchValueChange: (str: string) => void;
  storeHandleArchivedShow: (isShow: boolean) => void;
  storeUpdateArchive: (id: string, value: boolean) => void;
  storeSort: (data: AllSainstores) => void;
}

export type StoreSlice = { store: StoreState } & StoreActions;

export const SAINSTORE_KEYS: Record<
  StoreInputKey,
  {
    key: string;
    defaultValue: string;
    placeholder: string;
    label: string;
    showInPreview?: boolean;
  }
> = {
  storeName: {
    key: 'storeName',
    defaultValue: '',
    placeholder: '',
    label: '标题',
  },
  themeId: {
    key: 'themeId',
    defaultValue: '',
    placeholder: '',
    label: 'Theme ID',
    showInPreview: true,
  },
  previewKey: {
    key: 'previewKey',
    defaultValue: '',
    placeholder: '直接复制预览url',
    label: 'Preview Key',
    showInPreview: true,
  },
  baseUrl: {
    key: 'baseUrl',
    defaultValue: '',
    placeholder: 'https://xxx.com/products/xxx 或者 https://xxx.com/pages/xxx',
    label: '链接地址',
  },
  port: {
    key: 'port',
    defaultValue: '',
    placeholder: '',
    label: '本地端口',
  },
  shopifyDomain: {
    key: 'shopifyDomain',
    defaultValue: '',
    placeholder: 'xxx.myshopify.com',
    label: 'Shopify域名',
  },
  password: {
    key: 'password',
    defaultValue: '',
    placeholder: '',
    label: 'Store 密钥',
  },
  tapdUrl: {
    key: 'tapdUrl',
    defaultValue: '',
    placeholder: '',
    label: 'TAPD 地址',
  },
};

const initialData: AllSainstores = [];

export const createStoreSlice: SliceCreator<StoreSlice> = (set) => ({
  store: {
    data: initialData,
    searchValue: '',
    isEditing: false,
    isArchivedShow: false,
  },

  storeUpdate(id, key, value) {
    set(
      produce<RootState>((s) => {
        const item = getStoreById(s.store.data, id);
        if (item) {
          const result = formatUpdateValue(key, value);
          (Object.keys(result) as Array<StoreInputKey>).forEach((k) => {
            item[k] = result[k];
          });
        }
      })
    );
  },

  storeSort(newSortedVisibleList) {
    set(
      produce((s: RootState) => {
        const old = s.store.data;
        const visibleIds = newSortedVisibleList.map((i) => i.id);
        const hiddenItems = old.filter((i) => !visibleIds.includes(i.id));
        s.store.data = [...newSortedVisibleList, ...hiddenItems];
      })
    );
  },

  storeAdd() {
    const id = genID();

    const defaultStore = (
      Object.keys(SAINSTORE_KEYS) as Array<StoreInputKey>
    ).reduce(
      (acc, item) => {
        acc[item] = SAINSTORE_KEYS[item].defaultValue;
        return acc;
      },
      { id: id, status: 'edit' } as Sainstore
    );

    set(
      produce<RootState>((s) => {
        s.store.data.unshift(defaultStore);
        s.store.isEditing = true;
      })
    );
  },

  storeRemove(id) {
    set(
      produce<RootState>((s) => {
        s.store.data = s.store.data.filter((item) => item.id !== id);
      })
    );
  },

  storeEdit(id) {
    set(
      produce<RootState>((s) => {
        const item = s.store.data.find((d) => d.id === id);
        if (item) {
          item.status = 'edit';
          s.store.isEditing = true;
        }
      })
    );
  },

  storeExitEdit() {
    set(
      produce<RootState>((s) => {
        s.store.data.forEach((item) => {
          if (item.status === 'edit') {
            item.status = 'show';
          }
        });
        s.store.isEditing = false;
      })
    );
  },

  storeDuplicate(id) {
    set(
      produce<RootState>((s) => {
        const item = getStoreById(s.store.data, id);
        if (item) {
          const newId = genID();

          const data: Sainstore = {
            ...item,
            archive: false,
            id: newId,
            status: 'edit',
          };

          s.store.data.unshift(data);
          s.store.isEditing = true;
        }
      })
    );
  },

  storeHandleSearchValueChange(str) {
    set(
      produce<RootState>((s) => {
        s.store.searchValue = str;
      })
    );
  },

  storeHandleArchivedShow(isShow) {
    set(
      produce<RootState>((s) => {
        s.store.isArchivedShow = isShow;
      })
    );
  },

  storeUpdateArchive(id, value) {
    set(
      produce<RootState>((s) => {
        const item = getStoreById(s.store.data, id);
        if (item) {
          item['archive'] = value;
        }
      })
    );
  },
});

function formatUpdateValue(
  key: StoreInputKey,
  value: string
): Partial<Record<StoreInputKey, Sainstore[StoreInputKey]>> {
  switch (key) {
    case 'previewKey': {
      if (!value) {
        const result: Partial<Sainstore> = { [key]: '', previewType: '' };
        return result;
      }
      const previewKey = getUrlParam(value, 'preview_key');
      if (previewKey) {
        const previewType = getPreviewType(value);
        const result: Partial<Sainstore> = { [key]: previewKey };
        result['previewType'] = previewType;
        return result;
      }
      return { [key]: value };
    }
    case 'baseUrl': {
      const baseUrl = getBaseURL(value);
      if (baseUrl) {
        return { [key]: baseUrl };
      }
      return { [key]: value };
    }
    default:
      return { [key]: value };
  }
}

export function getStoreById(data: AllSainstores, id: string) {
  return data.find((item) => {
    return item.id === id;
  });
}

function getPreviewType(url: string): string {
  try {
    const u = new URL(url);
    if (u.pathname === '/pages') {
      return '/pages';
    } else if (u.pathname === '/products_preview') {
      return '/products_preview';
    } else {
      return '';
    }
  } catch (e) {
    console.error(e);
    return '';
  }
}
