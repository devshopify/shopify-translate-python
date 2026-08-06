import { useState } from 'react';
import { fetchTranslate } from '../service/llm/service';
import { useStore } from '../store';
import useParseTemplate from './useParseTemplate';
import _ from 'lodash';

const useLLMTranslate = (content?: { id: string; text: string }[]) => {
  const {
    languages,
    mappingTranslations,
    translateModes,
    pathProperties,
    llmParams,
    originJSON,
    translatedJSON,
    setTranslate,
    setPathMappingData,
  } = useStore();

  const [loading, setLoading] = useState(false);

  const handleLLMTranslate = async () => {
    const selectedLanguage = languages?.find((l) => !!l.selected)?.name;
    if (!selectedLanguage) return;
    const mappings = mappingTranslations?.map((m) => {
      return {
        mappingId: m.id,
        source: m.source,
        translation: m.translations[selectedLanguage]?.text,
      };
    });
    if (!mappings) return;
    if (!content) {
      const allSettings = useParseTemplate(translatedJSON);
      const filtered = allSettings.filter(({ path }) => {
        const originalValue = _.get(originJSON, path);
        const { hidden, filtered } = pathProperties[path] || {};
        return (
          typeof originalValue === 'string' &&
          !!originalValue &&
          !hidden &&
          !filtered
        );
      });
      content = filtered.map(({ path }) => {
        return {
          id: path,
          text: _.get(originJSON, path),
        };
      });
    }
    const getTranslation = async (
      c: {
        id: string;
        text: string;
      }[]
    ) => {
      const result = await fetchTranslate(
        selectedLanguage,
        c,
        mappings,
        llmParams
      );
      if (!Array.isArray(result?.results)) {
        if (c.length === 1) {
          setPathMappingData(c[0].id, {
            confidence: 0,
            mappingIds: undefined,
          });
        }
        return;
      }
      result.results.forEach((item) => {
        if (item && item.translation) {
          setTranslate(item.id, item.translation);
          setPathMappingData(item.id, {
            confidence: item.confidence,
            mappingIds: item.mappingIds,
          });
        }
      });
    };
    setLoading(true);
    if (translateModes === 'serial') {
      for (const singleContent of content) {
        await getTranslation([singleContent]);
      }
    } else {
      await getTranslation(content);
    }

    setLoading(false);
  };

  return { loading, handleLLMTranslate };
};

export { useLLMTranslate };
