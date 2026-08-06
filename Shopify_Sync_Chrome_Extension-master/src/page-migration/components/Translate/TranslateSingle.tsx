import { Button } from '@/components/ui/button';
import { ButtonGroup } from '@/components/ui/button-group';
import {
  Item,
  ItemActions,
  ItemContent,
  ItemHeader,
  ItemSeparator,
} from '@/components/ui/item';
import _ from 'lodash';
import {
  Bot,
  Check,
  CheckLine,
  Eye,
  EyeClosed,
  LoaderCircle,
  SquarePen,
  LocateFixed,
} from 'lucide-react';
import { useLLMTranslate } from '../../hooks/useLLMTranslate';
import { parseHTML, serialize } from '../../hooks/useParseHTML';
import { useStore } from '../../store';
import { ASTEditor } from './TranslateEditor';
import TranslateSingleHeader from './TranslateSingleHeader';
import { Tip } from '@/components/ui/tooltip';

const TranslateSingle: React.FC<{
  path: string;
  settingKey: string;
  sectionId: string;
  sectionType: string;
  blockType?: string;
  blockId?: string;
}> = (props) => {
  const { path } = props;
  const {
    llmParams,
    originJSON,
    translatedJSON,
    pathProperties,
    setTranslate,
    togglePathHidden,
    togglePathEditing,
    togglePathChecked,
    setPathMappingData,
    setTranslationCheckMapping,
  } = useStore();
  const originValue = _.get(originJSON, path);
  const originNode = parseHTML(originValue);

  const value = _.get(translatedJSON, path);
  const translatedNode = parseHTML(value);
  const { loading, handleLLMTranslate } = useLLMTranslate([
    { id: path, text: originValue },
  ]);

  const { hidden, filtered, checked, confidence, isEditing, mappingIds } =
    pathProperties[path] || {};

  const isHidden = hidden || filtered;

  let llmButtonStatus: {
    tip: string;
    children: React.ReactNode;
    className: string;
    disabled: boolean;
  } = {
    tip: '翻译',
    children: <Bot />,
    className: '',
    disabled: false,
  };
  if (loading) {
    llmButtonStatus.tip = '翻译中...';
    llmButtonStatus.children = <LoaderCircle className="animate-spin" />;
    llmButtonStatus.disabled = true;
  } else if (typeof confidence === 'number') {
    const c = confidence * 100;
    llmButtonStatus.children = c;
    llmButtonStatus.tip = '当前置信度';
    if (c >= 90) {
      llmButtonStatus.className = 'bg-emerald-50 text-emerald-700';
    } else if (c >= 75) {
      llmButtonStatus.className = 'bg-blue-50 text-blue-700';
    } else if (c >= 60) {
      llmButtonStatus.className = 'bg-amber-50 text-amber-800';
    } else if (c >= 40) {
      llmButtonStatus.className = 'bg-orange-50 text-orange-800';
    } else {
      llmButtonStatus.className = 'bg-rose-50 text-rose-700';
    }
  }
  return (
    <>
      <Item
        variant={`${isHidden ? 'muted' : 'default'}`}
        className="hover:bg-accent/40 hover:ring-1 hover:ring-accent/50"
      >
        <ItemHeader>
          <TranslateSingleHeader {...props} />
          <ItemActions>
            <ButtonGroup>
              {llmParams.status && (
                <>
                  {Array.isArray(mappingIds) && mappingIds.length > 0 && (
                    <Tip content="快速定位">
                      <Button
                        size="icon-sm"
                        variant="outline"
                        className="rounded-r-none"
                        onClick={() => setTranslationCheckMapping(mappingIds)}
                      >
                        <LocateFixed />
                      </Button>
                    </Tip>
                  )}
                  <Tip content={llmButtonStatus.tip}>
                    <Button
                      size="icon-sm"
                      variant="outline"
                      onClick={() => handleLLMTranslate()}
                      {...llmButtonStatus}
                    ></Button>
                  </Tip>
                </>
              )}
              <Tip content={isEditing ? '确认' : '编辑'}>
                <Button
                  size="icon-sm"
                  variant="outline"
                  onClick={() => togglePathEditing(path)}
                >
                  {isEditing ? <CheckLine /> : <SquarePen />}
                </Button>
              </Tip>
              <Tip
                content={filtered ? '已被关键字过滤' : hidden ? '显示' : '隐藏'}
              >
                <Button
                  size="icon-sm"
                  variant="outline"
                  disabled={filtered}
                  onClick={() => togglePathHidden(path)}
                >
                  {isHidden ? <EyeClosed /> : <Eye />}
                </Button>
              </Tip>
              <Tip content={checked ? '取消' : 'Checked!'}>
                <Button
                  size="icon-sm"
                  variant="outline"
                  className={checked ? 'bg-emerald-100' : ''}
                  onClick={() => togglePathChecked(path)}
                >
                  <Check className={checked ? 'text-emerald-700' : ''} />
                </Button>
              </Tip>
            </ButtonGroup>
          </ItemActions>
        </ItemHeader>
        <ItemContent className="flex flex-row gap-2 items-stretch">
          <ASTEditor nodes={originNode} disabled={true} />
          <ASTEditor
            nodes={translatedNode}
            originNodes={originNode}
            value={value}
            checked={checked}
            isEditing={pathProperties[path]?.isEditing}
            onChange={(newAst) => {
              const newHTML = serialize(newAst);
              setPathMappingData(path);
              setTranslate(path, newHTML);
            }}
            onValueChange={(newValue) => {
              setPathMappingData(path);
              setTranslate(path, newValue);
            }}
          />
        </ItemContent>
      </Item>
      <ItemSeparator />
    </>
  );
};

export default TranslateSingle;
