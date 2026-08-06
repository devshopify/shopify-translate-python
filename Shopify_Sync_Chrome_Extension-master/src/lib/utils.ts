import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { toast } from 'sonner';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function genID(): string {
  return Math.random().toString(36).slice(2, 10);
}

export function getUrlParam(url: string, key: string): string {
  try {
    return new URL(url).searchParams.get(key) || '';
  } catch {
    return '';
  }
}

export function getBaseURL(url: string): string {
  try {
    const { origin, pathname } = new URL(url);
    return `${origin}${pathname}`;
  } catch {
    return '';
  }
}

export function t(status: 'error' | 'success', value: string) {
  if (status === 'error') {
    toast.error(value, {
      className: 'bg-toast-error-bg! text-white!',
    });
    return;
  }
  if (status === 'success') {
    toast.success(value, {
      className: 'bg-toast-success-bg! text-white!',
    });
  }
}

export function copy(status: 'error' | 'success', value: string) {
  if (status === 'error') {
    toast.error(value, {
      className: 'bg-toast-error-bg! text-white!',
    });
    return;
  }
  if (status === 'success') {
    navigator.clipboard.writeText(value);
    toast.success('复制成功！', {
      className: 'bg-toast-success-bg! text-white!',
    });
  }
}

export function serialize(obj: object) {
  if (!obj) {
    return '';
  }
  return Object.entries(obj)
    .map(([k, v]) => `${k}:::${String(v)}`)
    .join('|||');
}

export function deserialize<T>(str: string): T {
  if (!str) {
    return {} as T;
  }
  return Object.fromEntries(str.split('|||').map((item) => item.split(':::')));
}

export function formatClipboardValue(value: string): string[] {
  if (!value) return [];

  value = value.replaceAll('\t', '');
  value = value.replaceAll('""', '');

  // 去掉头尾双引号
  if (value.startsWith('"') && value.endsWith('"')) {
    value = value.slice(1, -1);
  }

  return value
    .split(/\r?\n/) // 按换行分割
    .map((v) => v.trim()) // 每项 trim
    .filter((v) => v); // 去掉空项
}
