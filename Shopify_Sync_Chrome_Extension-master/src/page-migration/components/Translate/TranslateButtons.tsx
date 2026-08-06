import { Button } from '@/components/ui/button';
import { ButtonGroup } from '@/components/ui/button-group';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { copy } from '@/lib/utils';
import {
  ChevronDownIcon,
  Copy,
  RotateCcw,
  TextCursorInput,
  Trash,
} from 'lucide-react';
import { useStore } from '../../store';
import TranslateOriginInput from './TranslateOriginInput';
// import TranslateImageExtract from './TranslateImagesExtract';

const TranslateButtons = () => {
  const { translatedJSON, resetTranslate, removeAllTranslation } = useStore();
  return (
    <>
      {/* <TranslateImageExtract>
        <Button variant="outline">
          <Image />
          提取图片
        </Button>
      </TranslateImageExtract> */}
      <Button
        variant="outline"
        onClick={() => {
          if (translatedJSON) {
            copy('success', JSON.stringify(translatedJSON));
          } else {
            copy('error', '需要输入JSON');
          }
        }}
      >
        <Copy />
        复制
      </Button>
      <ButtonGroup>
        <TranslateOriginInput>
          <Button variant="outline" className="rounded-r-none">
            <TextCursorInput />
            输入原始JSON
          </Button>
        </TranslateOriginInput>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" className="!pl-2">
              <ChevronDownIcon />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="[--radius:1rem]">
            <DropdownMenuGroup>
              <DropdownMenuItem onClick={resetTranslate} variant="destructive">
                <RotateCcw />
                清空翻译
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={removeAllTranslation}
                variant="destructive"
              >
                <Trash />
                清空所有
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </ButtonGroup>
    </>
  );
};

export default TranslateButtons;
