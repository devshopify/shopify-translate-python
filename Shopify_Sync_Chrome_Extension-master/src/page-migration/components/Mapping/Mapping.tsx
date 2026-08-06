import { Separator } from '@/components/ui/separator';

import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from '@/components/ui/input-group';
import { ItemGroup } from '@/components/ui/item';
import { SearchIcon } from 'lucide-react';
import { useStore } from '../../store';
import TranslateClipboard from '../Utils/Clipboard';
import { MappingInput } from './MappingInput';
import MappingSingle from './MappingSingle';

const Mapping = () => {
  const {
    mappingTranslations,
    languages,
    mappingSearchValue,
    setMappingSearchValue,
  } = useStore();

  const filteredMappingTranslations = (mappingTranslations || []).filter(
    (t) => {
      const { source, translations } = t;
      const selectedLanguage = languages?.find((l) => l.selected)?.name;
      const languageItem = selectedLanguage && translations?.[selectedLanguage];
      const { text: currentTranslation } = languageItem || {};
      if (mappingSearchValue) {
        const searchValue = mappingSearchValue.toLowerCase();
        const sourceMatch = source.toLowerCase().includes(searchValue);
        const translationMatch = currentTranslation
          ? currentTranslation.toLowerCase().includes(searchValue)
          : false;
        if (!sourceMatch && !translationMatch) {
          return false;
        }
      }
      return true;
    }
  );

  return (
    <div className="flex flex-row gap-2 h-full">
      <div className="flex flex-col flex-1 gap-2 h-full">
        <div className="flex w-full items-center gap-2">
          <InputGroup>
            <InputGroupInput
              placeholder="搜索原文或译文"
              onFocus={(e) => e.target.select()}
              value={mappingSearchValue}
              onChange={(e) => setMappingSearchValue(e.target.value)}
            />
            <InputGroupAddon>
              <SearchIcon />
            </InputGroupAddon>
            <InputGroupAddon align="inline-end">
              {filteredMappingTranslations.length} 个结果
            </InputGroupAddon>
          </InputGroup>
        </div>
        <div className="flex gap-2 w-full flex-1 overflow-hidden">
          <ItemGroup className="flex-1 overflow-auto border rounded-md">
            {(filteredMappingTranslations || []).map((data, index) => {
              return <MappingSingle key={data.id} index={index} {...data} />;
            })}
          </ItemGroup>
        </div>
      </div>
      <div className="min-w-xs basis-xs h-full overflow-auto">
        <TranslateClipboard />
        <Separator className="mt-2" />
        <MappingInput />
      </div>
    </div>
  );
};

export default Mapping;
