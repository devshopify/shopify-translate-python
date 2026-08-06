type ExportPayload = {
  meta: {
    exportedAt: string;
    origin: string;
    extensionId: string;
  };
  localStorage: Record<string, string>;
  chromeStorageLocal: Record<string, unknown> | null;
};

type ImportOptions = {
  overwrite?: boolean;
};

type StorageTool = {
  exportData: () => Promise<ExportPayload>;
  importData: (payload: string | ExportPayload, options?: ImportOptions) => Promise<boolean>;
  importFromFile: (options?: ImportOptions) => Promise<boolean>;
};

const TOOL_NAME = '__EXT_DATA_TOOL__';

const hasChromeStorage = (): boolean =>
  typeof globalThis.chrome !== 'undefined' &&
  typeof globalThis.chrome.storage !== 'undefined' &&
  typeof globalThis.chrome.storage.local !== 'undefined';

const downloadJson = (filename: string, data: unknown) => {
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: 'application/json',
  });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};

const readFileAsText = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(reader.error || new Error('读取文件失败'));
    reader.readAsText(file, 'utf-8');
  });

const pickJsonFile = (): Promise<File> =>
  new Promise((resolve, reject) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/json,.json';
    input.onchange = () => {
      const file = input.files?.[0];
      if (!file) {
        reject(new Error('未选择文件'));
        return;
      }
      resolve(file);
    };
    input.click();
  });

const getChromeStorageLocal = async (): Promise<Record<string, unknown> | null> => {
  if (!hasChromeStorage()) return null;
  const runtime = chrome.runtime as unknown as { lastError?: { message?: string } };

  return await new Promise((resolve, reject) => {
    chrome.storage.local.get({}, (items) => {
      if (runtime.lastError) {
        reject(new Error(runtime.lastError.message || '读取 chrome.storage.local 失败'));
        return;
      }
      resolve(items || {});
    });
  });
};

const setChromeStorageLocal = async (obj: Record<string, unknown>): Promise<void> => {
  if (!hasChromeStorage()) return;
  const runtime = chrome.runtime as unknown as { lastError?: { message?: string } };

  await new Promise<void>((resolve, reject) => {
    chrome.storage.local.set(obj, () => {
      if (runtime.lastError) {
        reject(new Error(runtime.lastError.message || '写入 chrome.storage.local 失败'));
        return;
      }
      resolve();
    });
  });
};

const clearChromeStorageLocal = async (): Promise<void> => {
  if (!hasChromeStorage()) return;
  const runtime = chrome.runtime as unknown as { lastError?: { message?: string } };

  await new Promise<void>((resolve, reject) => {
    chrome.storage.local.clear(() => {
      if (runtime.lastError) {
        reject(new Error(runtime.lastError.message || '清空 chrome.storage.local 失败'));
        return;
      }
      resolve();
    });
  });
};

const createStorageTool = (): StorageTool => {
  return {
    async exportData() {
      const localData: Record<string, string> = {};
      for (let i = 0; i < localStorage.length; i += 1) {
        const key = localStorage.key(i);
        if (key !== null) {
          localData[key] = localStorage.getItem(key) || '';
        }
      }

      const chromeLocal = await getChromeStorageLocal();

      const data: ExportPayload = {
        meta: {
          exportedAt: new Date().toISOString(),
          origin: location.origin,
          extensionId: location.host,
        },
        localStorage: localData,
        chromeStorageLocal: chromeLocal,
      };

      const ts = new Date().toISOString().replace(/[:.]/g, '-');
      downloadJson(`extension-data-${ts}.json`, data);
      console.log('[EXT_DATA_TOOL] 导出完成', data);

      return data;
    },

    async importData(payload, options = {}) {
      const { overwrite = true } = options;
      const data = typeof payload === 'string' ? JSON.parse(payload) : payload;

      if (!data || typeof data !== 'object') {
        throw new Error('导入数据格式错误');
      }

      if (data.localStorage && typeof data.localStorage === 'object') {
        for (const [key, value] of Object.entries(data.localStorage)) {
          if (!overwrite && localStorage.getItem(key) !== null) continue;
          localStorage.setItem(key, value == null ? '' : String(value));
        }
      }

      if (data.chromeStorageLocal && typeof data.chromeStorageLocal === 'object') {
        if (overwrite) {
          await clearChromeStorageLocal();
          await setChromeStorageLocal(data.chromeStorageLocal);
        } else {
          const current = (await getChromeStorageLocal()) || {};
          await setChromeStorageLocal({ ...data.chromeStorageLocal, ...current });
        }
      }

      console.log('[EXT_DATA_TOOL] 导入完成，建议刷新页面');
      return true;
    },

    async importFromFile(options = {}) {
      const file = await pickJsonFile();
      const text = await readFileAsText(file);
      return this.importData(text, options);
    },
  };
};

export const installStorageTool = () => {
  const tool = createStorageTool();

  (globalThis as Record<string, unknown>)[TOOL_NAME] = tool;

  console.log(`[EXT_DATA_TOOL] 已挂载到 window.${TOOL_NAME}`);
  console.log(`[EXT_DATA_TOOL] 使用方式:\n- await ${TOOL_NAME}.exportData()\n- await ${TOOL_NAME}.importFromFile({ overwrite: true })`);
};
