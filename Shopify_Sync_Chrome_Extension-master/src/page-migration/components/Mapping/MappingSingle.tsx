import { Button } from '@/components/ui/button';
import { ButtonGroup } from '@/components/ui/button-group';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@/components/ui/input-group';
import {
  Item,
  ItemActions,
  ItemContent,
  ItemSeparator,
} from '@/components/ui/item';
import type { TranslationUnit } from '@/page-migration/store/model';
import { Check, ListPlus, Trash, Copy } from 'lucide-react';
import { useStore } from '../../store';
import { copy } from '@/lib/utils';

interface MappingSingleProps extends TranslationUnit {
  index: number;
  disabled?: boolean;
}

const MappingSingle: React.FC<MappingSingleProps> = (props) => {
  const { id, source, checked, translations, disabled } = props;
  const {
    languages,
    setOriginalMappingText,
    addStructure,
    removeStructure,
    toggleStructureItemChecked,
    setMappingTranslationText,
    toggleMappingChecked,
  } = useStore();

  const selectedLanguage = languages?.find((l) => l.selected)?.name;
  const languageItem = selectedLanguage && translations?.[selectedLanguage];
  const { text: currentTranslation, checked: languageChecked } =
    languageItem || {};

  return (
    <>
      <Item className="hover:bg-accent/40 hover:ring-1 hover:ring-accent/50">
        <ItemContent className="flex flex-row gap-2 items-stretch">
          <InputGroup>
            <InputGroupInput
              value={source}
              disabled={disabled}
              onFocus={(e) => e.target.select()}
              onChange={(e) => setOriginalMappingText(id, e.target.value)}
            />
            <InputGroupAddon align="inline-end">
              <InputGroupButton
                size="icon-xs"
                onClick={() => copy('success', source)}
              >
                <Copy />
              </InputGroupButton>
              <InputGroupButton
                className={checked ? 'bg-emerald-100' : ''}
                size="icon-xs"
                onClick={() => toggleStructureItemChecked(id)}
              >
                <Check className={checked ? 'text-emerald-700' : ''} />
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
          {languageItem && (
            <InputGroup>
              <InputGroupInput
                value={currentTranslation}
                disabled={disabled}
                onFocus={(e) => e.target.select()}
                onChange={(e) =>
                  setMappingTranslationText(
                    id,
                    selectedLanguage || '',
                    e.target.value
                  )
                }
              />
              <InputGroupAddon align="inline-end">
                <InputGroupButton
                  size="icon-xs"
                  onClick={() => copy('success', currentTranslation || '')}
                >
                  <Copy />
                </InputGroupButton>
                <InputGroupButton
                  size="icon-xs"
                  className={languageChecked ? 'bg-emerald-100' : ''}
                  onClick={() =>
                    toggleMappingChecked(id, selectedLanguage || '')
                  }
                >
                  <Check
                    className={languageChecked ? 'text-emerald-700' : ''}
                  />
                </InputGroupButton>
              </InputGroupAddon>
            </InputGroup>
          )}
        </ItemContent>
        {!disabled && (
          <ItemActions>
            <ButtonGroup>
              <Button
                size="icon-sm"
                variant="outline"
                onClick={() => addStructure(id)}
              >
                <ListPlus />
              </Button>
              <Button
                size="icon-sm"
                variant="destructive"
                onClick={() => removeStructure(id)}
              >
                <Trash />
              </Button>
            </ButtonGroup>
          </ItemActions>
        )}
      </Item>
      <ItemSeparator />
    </>
  );
};

export default MappingSingle;
