import { Button } from '@/components/ui/button';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from '@/components/ui/input-group';
import { Label } from '@/components/ui/label';
import { t } from '@/lib/utils';
import { useParseExcel } from '@/page-migration/hooks/useParseExcel';
import {
  fetchMapping,
  fetchMappingStructure,
} from '@/page-migration/service/llm/service';
import { LoaderCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useStore } from '../../store';
import { MappingPrompt, StructurePrompt } from '../LLM/LLMPromptField';

const DEFAULT_ORIGIN_LANG = 'original';

export const MappingInput: React.FC = () => {
  const { mappingTranslations, llmParams, setStructure, setMapping } =
    useStore();

  const hasOriginMappings =
    Array.isArray(mappingTranslations) && mappingTranslations.length > 0;
  const [file, setFile] = useState<File | null>(null);
  const [lang, setLang] = useState(DEFAULT_ORIGIN_LANG);
  const [sheetIndex, setSheetIndex] = useState<number>(0);
  const [fieldRange, setFieldRange] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!hasOriginMappings) {
      setLang(DEFAULT_ORIGIN_LANG);
    } else {
      setLang('');
    }
  }, [hasOriginMappings]);

  const handleSubmit = async () => {
    if (!file) return t('error', '请先上传 Excel 文件');
    if (!lang.trim()) return t('error', '请输入语种名称');
    if (!fieldRange.trim()) return t('error', '请输入 Excel 文案范围');

    setLoading(true);
    const result = await useParseExcel(file, sheetIndex, fieldRange);
    if (!hasOriginMappings) {
      const mappingStructure = await fetchMappingStructure(result, llmParams);
      if (mappingStructure) {
        setStructure(mappingStructure);
      }
    } else {
      const source = mappingTranslations.map((t) => ({
        id: t.id,
        source: t.source,
      }));
      const mappingResult = await fetchMapping(lang, source, result, llmParams);
      if (mappingResult) {
        setMapping(lang, mappingResult);
      }
    }

    setLoading(false);
  };

  if (!llmParams.status) {
    return null;
  }

  return (
    <div className="space-y-4 py-2">
      <InputGroup>
        <InputGroupAddon align="block-start">
          <Label className="flex-1 justify-start">上传 Excel 文件</Label>
        </InputGroupAddon>
        <InputGroupInput
          type="file"
          accept=".xlsx,.xls"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) setFile(f);
          }}
        />
      </InputGroup>

      <InputGroup>
        <InputGroupAddon align="block-start">
          <Label className="flex-1 justify-start">语种名称</Label>
          <InputGroupText className="text-muted-foreground text-xs opacity-50">
            （首次必须为 original）
          </InputGroupText>
        </InputGroupAddon>
        <InputGroupInput
          value={lang}
          disabled={!hasOriginMappings}
          onChange={(e) => setLang(e.target.value.trim())}
        />
      </InputGroup>

      <InputGroup>
        <InputGroupAddon align="block-start">
          <Label className="flex-1 justify-start">Excel 页签序号</Label>
          <InputGroupText className="text-muted-foreground text-xs opacity-50">
            （示例：0）
          </InputGroupText>
        </InputGroupAddon>
        <InputGroupInput
          value={sheetIndex}
          onChange={(e) => {
            const value = e.target.value.trim();
            if (value === '') {
              setSheetIndex(0);
            } else {
              const index = parseInt(value, 10);
              if (!isNaN(index)) {
                setSheetIndex(index);
              }
            }
          }}
        />
      </InputGroup>

      <InputGroup>
        <InputGroupAddon align="block-start">
          <Label className="flex-1 justify-start">Excel 单元格范围</Label>
          <InputGroupText className="text-muted-foreground text-xs opacity-50">
            （示例：B2:F12 或 G2:G13）
          </InputGroupText>
        </InputGroupAddon>
        <InputGroupInput
          value={fieldRange}
          onChange={(e) =>
            setFieldRange(e.target.value.toUpperCase().replace(/\s/g, ''))
          }
        />
      </InputGroup>
      {hasOriginMappings ? <MappingPrompt /> : <StructurePrompt />}
      <Button className="w-full" onClick={handleSubmit} disabled={loading}>
        {loading ? <LoaderCircle className="animate-spin" /> : '解析'}
      </Button>
    </div>
  );
};
