import { Button } from '@/components/ui/button';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from '@/components/ui/input-group';
import { ItemGroup } from '@/components/ui/item';
import { Separator } from '@/components/ui/separator';
import {
  Bot,
  Eye,
  EyeClosed,
  LoaderCircle,
  LocateFixed,
  SearchIcon,
} from 'lucide-react';
import useParseTemplate from '../../hooks/useParseTemplate';
import { useSettingKeyFilter } from '../../hooks/useSettingKeyFilter';
import { useStore } from '../../store';
import { TranslatePrompt } from '../LLM/LLMPromptField';
import TranslateClipboard from '../Utils/Clipboard';
import TranslateFilteredInput from './TranslateFilteredInput';
import TranslateSingle from './TranslateSingle';
import { useLLMTranslate } from '@/page-migration/hooks/useLLMTranslate';
import { useState } from 'react';
import TranslateCheckDrawer from './TranslateCheckDrawer';
import _ from 'lodash';
import searchMatch from '@/page-migration/hooks/useSearchMatch';
import { Tip } from '@/components/ui/tooltip';
import { ButtonGroup } from '@/components/ui/button-group';

const Translate = () => {
  const {
    llmParams,
    originJSON,
    translatedJSON,
    showHiddenPaths,
    jsonSearchValue,
    pathProperties,
    mappingTranslations,
    translationCheckMapping,
    translateModes,
    setJsonSearchValue,
    toggleShowHiddenPaths,
    setTranslationCheckMapping,
  } = useStore();

  const allSettings = useParseTemplate(translatedJSON);
  const { loading, handleLLMTranslate } = useLLMTranslate();
  const [leftContainerEl, setLeftContainerEl] = useState<HTMLDivElement>();

  useSettingKeyFilter(allSettings);

  const filteredSettings = allSettings.filter((setting) => {
    const { path } = setting;
    const { hidden, filtered } = pathProperties[path] || {};

    const originValue = _.get(originJSON, path);

    const value = _.get(translatedJSON, path);

    const isHidden = hidden || filtered;

    if (typeof value !== 'string' || !originValue) {
      return false;
    }
    if (isHidden && !showHiddenPaths) {
      return false;
    }

    const isMatch = searchMatch(jsonSearchValue, [originValue, value, path]);
    if (jsonSearchValue && !isMatch) {
      return false;
    }

    return true;
  });

  return (
    <div className="flex flex-row gap-2 h-full">
      <div
        ref={(node) => {
          if (node) setLeftContainerEl(node);
        }}
        className="flex flex-col flex-1 gap-2 h-full relative"
      >
        <div className="flex w-full items-center gap-2">
          <InputGroup>
            <InputGroupInput
              placeholder="搜索文本内容、路径；匹配时会去掉html标签、空格、标点符号等"
              onFocus={(e) => e.target.select()}
              value={jsonSearchValue}
              onChange={(e) => setJsonSearchValue(e.target.value)}
            />
            <InputGroupAddon>
              <SearchIcon />
            </InputGroupAddon>
            <InputGroupAddon align="inline-end">
              {filteredSettings.length} 个结果
            </InputGroupAddon>
          </InputGroup>
          <ButtonGroup>
            {!!mappingTranslations?.length && (
              <Tip content="打开映射对照表">
                <Button
                  variant="outline"
                  className=""
                  onClick={() => setTranslationCheckMapping(true)}
                >
                  <LocateFixed />
                </Button>
              </Tip>
            )}
            {llmParams.status && (
              <>
                <Tip
                  content={
                    loading
                      ? '翻译中...'
                      : `全部翻译，当前模式: ${translateModes === 'serial' ? '串行' : '聚合'}`
                  }
                >
                  <Button
                    variant="outline"
                    disabled={!!loading}
                    onClick={() => {
                      handleLLMTranslate();
                    }}
                  >
                    {loading ? (
                      <LoaderCircle className="animate-spin" />
                    ) : (
                      <Bot />
                    )}
                  </Button>
                </Tip>
              </>
            )}
            <TranslateFilteredInput />
            <Tip content={showHiddenPaths ? '全部隐藏' : '全部展示'}>
              <Button variant="outline" onClick={toggleShowHiddenPaths}>
                {showHiddenPaths ? <Eye /> : <EyeClosed />}
              </Button>
            </Tip>
          </ButtonGroup>
        </div>
        <div className="flex gap-2 w-full flex-1 overflow-hidden">
          <ItemGroup
            className={`flex-1 overflow-auto border rounded-md ${!!translationCheckMapping ? 'pb-[300]' : ''}`}
          >
            {filteredSettings.map((data) => {
              return <TranslateSingle key={data.path} {...data} />;
            })}
          </ItemGroup>
        </div>
        <TranslateCheckDrawer container={leftContainerEl} />
      </div>
      <div className="min-w-xs basis-xs h-full overflow-auto">
        <TranslateClipboard />
        <Separator className="mt-2 mb-2" />
        <TranslatePrompt />
      </div>
    </div>
  );
};

export default Translate;
