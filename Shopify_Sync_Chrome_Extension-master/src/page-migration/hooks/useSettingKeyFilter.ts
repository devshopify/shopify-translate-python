import { useEffect } from 'react';
import { useStore } from '../store';
import type { AllSettings } from './useParseTemplate';

const useSettingKeyFilter = (allSettings: AllSettings) => {
  const { filterdKeys, uniqueId, setPathFiltered } = useStore();

  useEffect(() => {
    const result: Record<string, boolean> = {};

    allSettings.forEach(({ path, settingKey, sectionType, blockType }) => {
      const isFiltered = filterdKeys.some((rawKey) => {
        if (!rawKey) return false;

        // 规则 1：普通字符串，包含即可
        if (!rawKey.startsWith('[')) {
          return settingKey.includes(rawKey);
        }

        // 规则 2： [stringA]
        let match = rawKey.match(/^\[([^\]]+)\]$/);
        if (match) {
          const inner = match[1];

          // 规则 3： [sectionType:A]，仅匹配sectionType
          const sectionMatch = inner.match(/^sectionType:([^\]]+)$/);
          if (sectionMatch) {
            return sectionType === sectionMatch[1];
          }

          return settingKey === inner;
        }

        // 规则 4： [sectionType:stringA][stringB]
        match = rawKey.match(/^\[sectionType:([^\]]+)\]\[([^\]]+)\]$/);
        if (match) {
          const [, sec, key] = match;
          return sectionType === sec && settingKey === key && !blockType;
        }

        // 规则 5： [sectionType:stringA][blockType:stringB][stringC]
        match = rawKey.match(
          /^\[sectionType:([^\]]+)\]\[blockType:([^\]]+)\]\[([^\]]+)\]$/
        );
        if (match) {
          const [, sec, block, key] = match;
          return (
            sectionType === sec && blockType === block && settingKey === key
          );
        }

        return false;
      });

      result[path] = isFiltered;
    });

    setPathFiltered(result);
  }, [uniqueId, filterdKeys, allSettings]);
};

function buildFilterKey({
  settingKey,
  sectionType,
  blockType,
}: {
  settingKey: string;
  sectionType?: string;
  blockType?: string;
}): string {
  if (sectionType && blockType) {
    return `[sectionType:${sectionType}][blockType:${blockType}][${settingKey}]`;
  }

  if (sectionType && !blockType) {
    return `[sectionType:${sectionType}][${settingKey}]`;
  }

  return `[${settingKey}]`;
}

export { useSettingKeyFilter, buildFilterKey };
