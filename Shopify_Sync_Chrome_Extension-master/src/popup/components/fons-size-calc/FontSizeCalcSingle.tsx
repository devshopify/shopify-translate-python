import { ButtonGroup } from '@/components/ui/button-group';
import { Button } from '@/components/ui/button.tsx';
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemTitle,
} from '@/components/ui/item.tsx';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
} from '@/components/ui/input-group';
import { Label } from '@/components/ui/label.tsx';
import { CircleX, SquarePen, Trash, Copy, ChevronDownIcon } from 'lucide-react';
import { useStore } from '../../store';
import {
  FONTSIZE_KEYS,
  getFontSizeCalcById,
  type FontSize,
} from './fontSizeCalcSlice';
import useFontSizeCalcCopy from './fontSizeCalcCopy';

interface Props {
  id: string;
}

const FontSizeCalcSingle: React.FC<Props> = ({ id }) => {
  const {
    fontSizeCalc,
    fontSizeCalcUpdate,
    fontSizeCalcEdit,
    fontSizeCalcRemove,
  } = useStore();

  const item = getFontSizeCalcById(fontSizeCalc.data, id);

  if (!item) {
    return;
  }

  const { text, copy, fullText } = useFontSizeCalcCopy(item);

  return (
    <Item variant="outline" className="items-end">
      {item.status === 'edit' ? (
        <div className="flex flex-col w-full gap-8">
          {(
            Object.keys(FONTSIZE_KEYS) as Array<
              keyof Omit<FontSize, 'id' | 'status'>
            >
          ).map((key) => {
            const { label, placeholder } = FONTSIZE_KEYS[key];

            return (
              <div key={key} className="flex w-full items-center gap-2">
                <Label className="w-25 justify-end" htmlFor={key}>
                  {label}:
                </Label>
                <InputGroup>
                  <InputGroupInput
                    id={key}
                    placeholder={placeholder}
                    value={item[key]}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                      fontSizeCalcUpdate(id, key, e.target.value);
                    }}
                  />
                  <InputGroupAddon align="inline-end">
                    <InputGroupButton
                      size="icon-xs"
                      onClick={() => {
                        fontSizeCalcUpdate(id, key, '0');
                      }}
                    >
                      <CircleX />
                    </InputGroupButton>
                  </InputGroupAddon>
                </InputGroup>
              </div>
            );
          })}
        </div>
      ) : (
        <>
          <ItemContent>
            <ItemTitle>
              屏幕宽度：{item.screenMinWidth} ~ {item.screenMaxWidth}
            </ItemTitle>
            <ItemDescription className="flex gap-2">
              {(
                Object.keys(FONTSIZE_KEYS) as Array<
                  keyof Omit<FontSize, 'id' | 'status'>
                >
              ).map((key) => {
                const { label, showInPreview } = FONTSIZE_KEYS[key];
                if (!showInPreview) return;
                return (
                  <div key={key}>
                    <InputGroup>
                      <InputGroupInput
                        id={key}
                        placeholder={label}
                        value={item[key]}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                          fontSizeCalcUpdate(id, key, e.target.value);
                        }}
                      />
                      <InputGroupAddon align="inline-end">
                        <InputGroupText>px</InputGroupText>
                      </InputGroupAddon>
                    </InputGroup>
                  </div>
                );
              })}
            </ItemDescription>
          </ItemContent>
          <ItemActions>
            <ButtonGroup>
              <Button variant="outline" onClick={() => copy(text)}>
                <Copy />
                {text}
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className="!pl-2">
                    <ChevronDownIcon />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="[--radius:1rem]">
                  <DropdownMenuGroup>
                    <DropdownMenuItem onClick={() => copy(fullText)}>
                      <Copy />
                      {fullText}
                    </DropdownMenuItem>
                  </DropdownMenuGroup>
                </DropdownMenuContent>
              </DropdownMenu>
            </ButtonGroup>
            <ButtonGroup>
              <Button variant="outline" onClick={() => fontSizeCalcEdit(id)}>
                <SquarePen />
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className="!pl-2">
                    <ChevronDownIcon />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="[--radius:1rem]">
                  <DropdownMenuGroup>
                    <DropdownMenuItem
                      variant="destructive"
                      onClick={() => fontSizeCalcRemove(id)}
                    >
                      <Trash />
                      删除
                    </DropdownMenuItem>
                  </DropdownMenuGroup>
                </DropdownMenuContent>
              </DropdownMenu>
            </ButtonGroup>
          </ItemActions>
        </>
      )}
    </Item>
  );
};

export default FontSizeCalcSingle;
