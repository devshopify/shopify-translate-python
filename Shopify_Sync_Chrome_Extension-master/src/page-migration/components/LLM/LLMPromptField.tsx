import {
  InputGroup,
  InputGroupAddon,
  InputGroupTextarea,
} from '@/components/ui/input-group';
import { Label } from '@/components/ui/label.tsx';
import {
  Popover,
  PopoverContent,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemTitle,
} from '@/components/ui/item';
import { Switch } from '@/components/ui/switch';
import type React from 'react';
import { useStore } from '../../store';
import type { LLMParams } from '../../store/model';
import { Button } from '@/components/ui/button';
import { Flag, Settings } from 'lucide-react';
import {
  mappingOutputSchema,
  statusOutputSchema,
  structureOutputSchema,
  translateOutputSchema,
} from '@/page-migration/service/llm/service';

type PromptKey = keyof LLMParams['prompts'];

interface PromptFieldProps {
  promptKey: PromptKey;
  label: string;
  params?: Record<string, string>;
  settings?: React.ReactNode;
}

const PromptField: React.FC<PromptFieldProps> = ({
  promptKey,
  label,
  params,
  settings,
}) => {
  const { llmParams, setLLMParams } = useStore();

  const handleParamsChange = (key: keyof LLMParams, value: object) => {
    const newParams = { ...(llmParams || {}), [key]: value };
    setLLMParams(newParams);
  };

  return (
    <InputGroup>
      <InputGroupTextarea
        value={llmParams?.prompts?.[promptKey] || ''}
        onChange={(e) => {
          handleParamsChange('prompts', {
            ...llmParams?.prompts,
            [promptKey]: e.target.value,
          });
        }}
      />
      <InputGroupAddon align="block-start" className="flex flex-row">
        <Label className="justify-start flex-1">{label} Prompt:</Label>
        {params && (
          <Popover>
            <PopoverTrigger>
              <Button variant="ghost" size="icon-sm">
                <Flag />
              </Button>
            </PopoverTrigger>

            <PopoverContent className="w-auto">
              <PopoverHeader className="pb-2">
                <PopoverTitle>可选参数</PopoverTitle>
              </PopoverHeader>

              <div className="flex flex-col gap-2 text-xs">
                {Object.entries(params).map(([key, value]) => (
                  <div
                    key={key}
                    className="flex items-center gap-1 px-2 py-1 rounded-md bg-muted border whitespace-nowrap"
                  >
                    <span className="font-mono text-primary">{`{{${key}}}`}</span>
                    <span className="text-muted-foreground">=</span>
                    <span className="font-mono text-foreground truncate">
                      {value}
                    </span>
                  </div>
                ))}
              </div>
            </PopoverContent>
          </Popover>
        )}
        {settings && (
          <Popover>
            <PopoverTrigger>
              <Button variant="ghost" size="icon-sm">
                <Settings />
              </Button>
            </PopoverTrigger>

            <PopoverContent className="w-auto">{settings}</PopoverContent>
          </Popover>
        )}
      </InputGroupAddon>
    </InputGroup>
  );
};

export const TestPrompt = () => (
  <PromptField
    promptKey="test"
    label="测试"
    params={{
      outputSchema: statusOutputSchema,
    }}
  />
);

export const StructurePrompt = () => {
  const { llmParams } = useStore();
  if (!llmParams.status) {
    return null;
  }
  return (
    <PromptField
      promptKey="structure"
      label="结构化文案"
      params={{
        originalData: 'string[][]',
        outputSchema: structureOutputSchema,
      }}
    />
  );
};

export const MappingPrompt = () => {
  const { llmParams } = useStore();
  if (!llmParams.status) {
    return null;
  }
  return (
    <PromptField
      promptKey="mapping"
      label="映射对应关系"
      params={{
        language: 'string',
        source: 'Array<{ id: string; source: string }>',
        originalData: 'string[][]',
        outputSchema: mappingOutputSchema,
      }}
    />
  );
};

export const TranslatePrompt = () => {
  const { llmParams, translateModes, setTranslateModes } = useStore();
  if (!llmParams.status) {
    return null;
  }

  const settings = (
    <SettingsContent
      settingsItems={[
        {
          label: `全部翻译模式，当前模式: ${translateModes === 'serial' ? '串行' : '聚合'}`,
          description: (
            <>
              <div>
                聚合模式会将所有文本一次性发送给LLM，当文本内容过多(尤其是包含script、svg等内容)时可能会导致请求失败
              </div>
              <div>串行模式会逐条发送文本给LLM，会增加翻译时间和token成本</div>
            </>
          ),
          actions: (
            <Switch
              checked={translateModes === 'serial'}
              onCheckedChange={(checked) =>
                setTranslateModes(checked ? 'serial' : 'batch')
              }
            />
          ),
        },
      ]}
    />
  );

  return (
    <PromptField
      promptKey="translate"
      label="翻译"
      params={{
        language: 'string',
        mappings:
          'Array<{ mappingId: string; source: string; translation: string }>',
        content: 'Array<{ id: string; text: string }>',
        outputSchema: translateOutputSchema,
      }}
      settings={settings}
    />
  );
};

const SettingsContent = ({
  settingsItems,
}: {
  settingsItems: {
    label: React.ReactNode;
    description: React.ReactNode;
    actions: React.ReactNode;
  }[];
}) => {
  return (
    <>
      {settingsItems.map((item) => (
        <Item>
          <ItemContent>
            <ItemTitle>{item.label}</ItemTitle>
            <ItemDescription>{item.description}</ItemDescription>
          </ItemContent>
          <ItemActions>{item.actions}</ItemActions>
        </Item>
      ))}
    </>
  );
};
