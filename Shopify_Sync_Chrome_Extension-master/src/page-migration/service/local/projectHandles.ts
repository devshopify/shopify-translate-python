const DB_NAME = 'PageMigrationFileHandles';
const STORE_NAME = 'project-directory-handles';
const DB_VERSION = 1;

type PermissionMode = 'read' | 'readwrite';

type IterableDirectoryHandle = FileSystemDirectoryHandle & {
  entries?: () => AsyncIterable<[string, FileSystemHandle]>;
  queryPermission?: (descriptor?: {
    mode?: PermissionMode;
  }) => Promise<PermissionState>;
  requestPermission?: (descriptor?: {
    mode?: PermissionMode;
  }) => Promise<PermissionState>;
};

interface ProjectDirectoryHandleRecord {
  projectId: string;
  handle: FileSystemDirectoryHandle;
}

let dbPromise: Promise<IDBDatabase> | undefined;

const getDB = () => {
  if (dbPromise) {
    return dbPromise;
  }

  dbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'projectId' });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });

  return dbPromise;
};

const withStore = async <T>(
  mode: IDBTransactionMode,
  handler: (store: IDBObjectStore) => Promise<T>
) => {
  const db = await getDB();

  return new Promise<T>((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, mode);
    const store = transaction.objectStore(STORE_NAME);

    handler(store)
      .then((result) => {
        transaction.oncomplete = () => resolve(result);
        transaction.onerror = () => reject(transaction.error);
        transaction.onabort = () => reject(transaction.error);
      })
      .catch(reject);
  });
};

const requestToPromise = <T = unknown>(request: IDBRequest<T>) =>
  new Promise<T>((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });

const verifyDirectoryHandlePermission = async (
  handle: IterableDirectoryHandle,
  request = false,
  mode: PermissionMode = 'read'
) => {
  if (handle.queryPermission) {
    const permission = await handle.queryPermission({ mode });
    if (permission === 'granted') {
      return true;
    }
  }

  if (request && handle.requestPermission) {
    const permission = await handle.requestPermission({ mode });
    return permission === 'granted';
  }

  return false;
};

export const saveProjectDirectoryHandle = async (
  projectId: string,
  handle: FileSystemDirectoryHandle
) => {
  await withStore('readwrite', async (store) => {
    await requestToPromise(
      store.put({
        projectId,
        handle,
      } satisfies ProjectDirectoryHandleRecord)
    );
  });
};

export const getProjectDirectoryHandle = async (projectId?: string) => {
  if (!projectId) return undefined;

  return withStore('readonly', async (store) => {
    const record = await requestToPromise<ProjectDirectoryHandleRecord | undefined>(
      store.get(projectId)
    );
    return record?.handle;
  });
};

export const removeProjectDirectoryHandle = async (projectId: string) => {
  await withStore('readwrite', async (store) => {
    await requestToPromise(store.delete(projectId));
  });
};

export const verifyProjectDirectoryPermission = async (
  projectId?: string,
  request = false
) => {
  const handle = await getProjectDirectoryHandle(projectId);
  if (!handle) {
    return false;
  }

  return verifyDirectoryHandlePermission(
    handle as IterableDirectoryHandle,
    request
  );
};

export const listProjectTemplateJsonFiles = async (projectId?: string) => {
  const handle = await getProjectDirectoryHandle(projectId);
  if (!handle) {
    return [];
  }

  const hasPermission = await verifyDirectoryHandlePermission(
    handle as IterableDirectoryHandle
  );
  if (!hasPermission) {
    return [];
  }

  try {
    const templatesDir = await handle.getDirectoryHandle('templates');
    const templates: string[] = [];
    const iterableTemplatesDir = templatesDir as IterableDirectoryHandle;

    if (!iterableTemplatesDir.entries) {
      return [];
    }

    for await (const [name, child] of iterableTemplatesDir.entries()) {
      if (child.kind === 'file' && name.endsWith('.json')) {
        templates.push(`templates/${name}`);
      }
    }

    return templates.sort((a, b) => a.localeCompare(b));
  } catch {
    return [];
  }
};

const listDirectoryFiles = async (
  directory: FileSystemDirectoryHandle,
  parentPath = ''
) => {
  const iterableDirectory = directory as IterableDirectoryHandle;
  if (!iterableDirectory.entries) {
    return [];
  }

  const files: string[] = [];

  for await (const [name, child] of iterableDirectory.entries()) {
    const nextPath = parentPath ? `${parentPath}/${name}` : name;
    if (child.kind === 'file') {
      files.push(nextPath);
      continue;
    }

    if (child.kind === 'directory') {
      files.push(...(await listDirectoryFiles(child as FileSystemDirectoryHandle, nextPath)));
    }
  }

  return files;
};

export const listProjectAllFiles = async (projectId?: string) => {
  const handle = await getProjectDirectoryHandle(projectId);
  if (!handle) {
    return [];
  }

  const hasPermission = await verifyDirectoryHandlePermission(
    handle as IterableDirectoryHandle
  );
  if (!hasPermission) {
    return [];
  }

  try {
    const files = await listDirectoryFiles(handle);
    return files.sort((a, b) => a.localeCompare(b));
  } catch {
    return [];
  }
};

export const readProjectTextFile = async (
  projectId: string | undefined,
  filePath: string
) => {
  if (!projectId || !filePath) {
    return undefined;
  }

  const handle = await getProjectDirectoryHandle(projectId);
  if (!handle) {
    return undefined;
  }

  const hasPermission = await verifyDirectoryHandlePermission(
    handle as IterableDirectoryHandle
  );
  if (!hasPermission) {
    return undefined;
  }

  try {
    const parts = filePath.split('/').filter(Boolean);
    if (!parts.length) {
      return undefined;
    }

    let currentDirectory: FileSystemDirectoryHandle = handle;
    for (let i = 0; i < parts.length - 1; i += 1) {
      currentDirectory = await currentDirectory.getDirectoryHandle(parts[i]);
    }

    const fileHandle = await currentDirectory.getFileHandle(parts[parts.length - 1]);
    const file = await fileHandle.getFile();
    return file.text();
  } catch {
    return undefined;
  }
};

export const writeProjectTextFile = async (
  projectId: string | undefined,
  filePath: string,
  content: string
) => {
  if (!projectId || !filePath) {
    return false;
  }

  const handle = await getProjectDirectoryHandle(projectId);
  if (!handle) {
    return false;
  }

  const hasPermission = await verifyDirectoryHandlePermission(
    handle as IterableDirectoryHandle,
    true,
    'readwrite'
  );
  if (!hasPermission) {
    return false;
  }

  try {
    const parts = filePath.split('/').filter(Boolean);
    if (!parts.length) {
      return false;
    }

    let currentDirectory: FileSystemDirectoryHandle = handle;
    for (let i = 0; i < parts.length - 1; i += 1) {
      currentDirectory = await currentDirectory.getDirectoryHandle(parts[i], {
        create: true,
      });
    }

    const fileHandle = await currentDirectory.getFileHandle(
      parts[parts.length - 1],
      { create: true }
    );
    const writable = await fileHandle.createWritable();
    await writable.write(content);
    await writable.close();
    return true;
  } catch {
    return false;
  }
};
