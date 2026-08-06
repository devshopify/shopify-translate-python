import { ButtonGroup } from '@/components/ui/button-group';
import { Button } from '@/components/ui/button.tsx';
import { Badge } from '@/components/ui/badge';
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemTitle,
} from '@/components/ui/item.tsx';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@/components/ui/input-group';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Label } from '@/components/ui/label.tsx';
import {
  CircleX,
  SquarePen,
  Trash,
  Copy,
  ChevronDownIcon,
  Archive,
  Files,
  Grip,
  Link,
} from 'lucide-react';
import { useStore } from '../../store';
import { copyUrl, copyLocalUrl, copyTOML, copyYML } from './storesCopy';
import { getStoreById, SAINSTORE_KEYS, type StoreInputKey } from './storeSlice';

interface Props {
  id: string;
}

const StoreSingle: React.FC<Props> = ({ id }) => {
  const {
    store,
    storeUpdate,
    storeEdit,
    storeRemove,
    storeUpdateArchive,
    storeDuplicate,
  } = useStore();

  const data = getStoreById(store.data, id);

  if (!data) {
    return;
  }

  if (store.searchValue && data.status !== 'edit') {
    if (
      !data.storeName ||
      !data.storeName
        .trim()
        .toLocaleLowerCase()
        .includes(store.searchValue.trim().toLocaleLowerCase())
    ) {
      return;
    }
  }

  if (!store.isArchivedShow && data.archive) {
    return;
  }

  return (
    <Item
      variant={store.isArchivedShow && data.archive ? 'muted' : 'outline'}
      className="items-end"
    >
      {data.status === 'edit' ? (
        <div className="flex flex-col w-full gap-8">
          {(Object.keys(SAINSTORE_KEYS) as Array<StoreInputKey>).map((key) => {
            const { label, placeholder } = SAINSTORE_KEYS[key];

            return (
              <div key={key} className="flex w-full items-center gap-2">
                <Label className="w-25 justify-end" htmlFor={key}>
                  {label}:
                </Label>
                <InputGroup>
                  <InputGroupInput
                    id={key}
                    placeholder={placeholder}
                    value={data[key]}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                      storeUpdate(id, key, e.target.value);
                    }}
                  />
                  <InputGroupAddon align="inline-end">
                    <InputGroupButton
                      size="icon-xs"
                      onClick={() => {
                        storeUpdate(id, key, '');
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
            <ItemTitle className="mb-2">
              {data.storeName}
              <Badge variant="secondary" className="bg-blue-500 text-white">
                {data.previewType?.includes('page')
                  ? 'Page'
                  : data.previewType?.includes('product')
                    ? 'Product'
                    : 'none'}
              </Badge>
            </ItemTitle>
            <ItemDescription className="flex gap-2 flex-col ">
              {(Object.keys(SAINSTORE_KEYS) as Array<StoreInputKey>).map(
                (key) => {
                  const { label, showInPreview, placeholder } =
                    SAINSTORE_KEYS[key];
                  if (!showInPreview) return;
                  return (
                    <div key={key} className="flex gap-1 align-center">
                      <InputGroup>
                        <InputGroupInput
                          id={key}
                          placeholder={placeholder}
                          value={data[key]}
                          onChange={(
                            e: React.ChangeEvent<HTMLInputElement>
                          ) => {
                            storeUpdate(id, key, e.target.value);
                          }}
                        />
                        <InputGroupAddon>
                          <Label className="w-30 justify-start" htmlFor={key}>
                            {label}:
                          </Label>
                        </InputGroupAddon>
                      </InputGroup>
                    </div>
                  );
                }
              )}
            </ItemDescription>
          </ItemContent>
          <ItemActions className="flex-col items-end">
            <ButtonGroup>
              <Button variant="outline" onClick={copyUrl(data)}>
                <Link />
                Preview
              </Button>
              <Button variant="outline" onClick={copyLocalUrl(data)}>
                <Link />
                Local
              </Button>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className="!pl-2">
                    <ChevronDownIcon />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="[--radius:1rem]">
                  <DropdownMenuGroup>
                    <DropdownMenuItem onClick={copyTOML(data)}>
                      <Copy />
                      TOML
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={copyYML(data)}>
                      <Copy />
                      YAML
                    </DropdownMenuItem>
                  </DropdownMenuGroup>
                </DropdownMenuContent>
              </DropdownMenu>
            </ButtonGroup>
            <ButtonGroup>
              <Button variant="outline" className="sort-handle cursor-grab">
                <Grip />
              </Button>
              <Button variant="outline" onClick={() => storeEdit(id)}>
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
                    <DropdownMenuItem onClick={() => storeDuplicate(id)}>
                      <Files />
                      复制
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => storeUpdateArchive(id, !data.archive)}
                    >
                      <Archive />
                      {data.archive ? '取消存档' : '存档'}
                    </DropdownMenuItem>
                  </DropdownMenuGroup>
                  <DropdownMenuSeparator />
                  <DropdownMenuGroup>
                    <DropdownMenuItem
                      variant="destructive"
                      onClick={() => storeRemove(id)}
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

export default StoreSingle;
