import { Button } from '@/components/ui/button';
import { ButtonGroup } from '@/components/ui/button-group';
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
  InputGroupInput,
} from '@/components/ui/input-group';
import { Label } from '@/components/ui/label';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { ChevronDownIcon, ListPlus, Trash } from 'lucide-react';
import { useState } from 'react';
import { useStore } from '../../store';

const MappintButtons = () => {
  const { removeAllMapping, removeSelectedLanguage, addStructure, setMapping } =
    useStore();
  return (
    <>
      <ButtonGroup>
        <Button
          variant="outline"
          onClick={() => {
            addStructure();
          }}
        >
          <ListPlus />
          新增文案
        </Button>
        <LanguageInput onConfirm={(language) => setMapping(language)}>
          <Button variant="outline" className="rounded-none">
            <ListPlus />
            新增语种
          </Button>
        </LanguageInput>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" className="!pl-2">
              <ChevronDownIcon />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="[--radius:1rem]">
            <DropdownMenuGroup>
              <DropdownMenuItem
                onClick={removeSelectedLanguage}
                variant="destructive"
              >
                <Trash />
                清空当前语种
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={removeAllMapping}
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

export default MappintButtons;

const LanguageInput: React.FC<{
  children: React.ReactNode;
  onConfirm: (language: string) => void;
}> = (props) => {
  const [value, setValue] = useState('');

  const handleClick = () => {
    props.onConfirm(value);
  };

  return (
    <>
      <Popover>
        <PopoverTrigger>{props.children}</PopoverTrigger>
        <PopoverContent className="w-64 flex flex-col gap-2" align="start">
          <InputGroup>
            <InputGroupAddon align="block-start">
              <Label className="flex-1 justify-start">语种名称:</Label>
            </InputGroupAddon>
            <InputGroupInput
              value={value}
              onChange={(e) => setValue(e.target.value.trim())}
            />
          </InputGroup>
          <Button variant="outline" onClick={handleClick} className="self-end">
            确定
          </Button>
        </PopoverContent>
      </Popover>
    </>
  );
};
