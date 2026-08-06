import { SAINSTORE_KEYS, type Sainstore } from './storeSlice';
import { copy } from '@/lib/utils';

export const copyUrl = (data: Sainstore) => {
  return () => {
    let { baseUrl } = data;
    const { themeId, previewKey, previewType } = data;
    if (!baseUrl) {
      copy('error', `需要${SAINSTORE_KEYS.baseUrl.label}`);
      return;
    }

    const params: any = {};
    if (themeId) {
      params['preview_theme_id'] = themeId;
    }
    if (previewKey) {
      params['preview_key'] = previewKey;
      if (previewType) {
        baseUrl = `${new URL(baseUrl).origin}${previewType}`;
      }
    }

    const url = new URL(baseUrl);

    Object.entries(params).forEach(([key, value]) => {
      url.searchParams.set(key, String(value));
    });

    copy('success', url.toString());
  };
};

export const copyLocalUrl = (data: Sainstore) => {
  return () => {
    const { port, previewKey, previewType, baseUrl } = data;
    if (!port) {
      copy('error', `需要${SAINSTORE_KEYS.port.label}`);
      return;
    }
    let baseLocalUrl = `http://127.0.0.1:${port}`;
    const params: any = {};
    if (previewKey) {
      params['preview_key'] = previewKey;
      if (previewType) {
        baseLocalUrl = `${new URL(baseLocalUrl).origin}${previewType}`;
      }
    } else {
      if (!baseUrl) {
        copy('error', `需要${SAINSTORE_KEYS.baseUrl.label}`);
        return;
      }
      baseLocalUrl = `${new URL(baseLocalUrl).origin}${new URL(baseUrl).pathname}`;
    }

    const url = new URL(baseLocalUrl);

    Object.entries(params).forEach(([key, value]) => {
      url.searchParams.set(key, String(value));
    });

    copy('success', url.toString());
  };
};

export const copyTOML = (data: Sainstore) => {
  return () => {
    const { storeName, password, themeId, shopifyDomain } = data;

    if (!storeName || !themeId || !shopifyDomain) {
      copy(
        'error',
        `需要${SAINSTORE_KEYS.storeName.label}、${SAINSTORE_KEYS.password.label}、${SAINSTORE_KEYS.themeId.label}、${SAINSTORE_KEYS.shopifyDomain.label}`
      );
      return;
    }

    let str = `[environments.${storeName}]\ntheme = "${themeId}"\nstore = "${shopifyDomain}"`;

    if (password) {
      str = str + `\npassword  = "${password}"`
    }

    copy('success', str);
  };
};

export const copyYML = (data: Sainstore) => {
  return () => {
    const { password, themeId, shopifyDomain } = data;
    if (!password || !themeId || !shopifyDomain) {
      copy(
        'error',
        `需要${SAINSTORE_KEYS.password.label}、${SAINSTORE_KEYS.themeId.label}、${SAINSTORE_KEYS.shopifyDomain.label}`
      );
      return;
    }
    const str = `development:\n  password: ${password}\n  theme_id: "${themeId}"\n  store: ${shopifyDomain}`;

    copy('success', str);
  };
};
