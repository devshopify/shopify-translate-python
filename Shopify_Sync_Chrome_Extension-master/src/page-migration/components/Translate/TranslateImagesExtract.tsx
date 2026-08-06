import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Item, ItemContent, ItemGroup, ItemTitle } from '@/components/ui/item';
import { copy } from '@/lib/utils';
import { Copy } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useStore } from '../../store';

const TranslateImageExtract: React.FC<{ children: React.ReactNode }> = (
  props
) => {
  const { originJSON } = useStore();
  const [copyed, setCopied] = useState(new Set<string>());

  const handleDialogOpen = (open: boolean) => {
    if (open) {
      setCopied(new Set<string>());
    }
  };

  const handleCopy = (name: string) => {
    const newSet = new Set(copyed);
    newSet.add(name);
    setCopied(newSet);
    copy('success', name);
  };

  const allImages = useMemo(() => {
    const imagesSet = new Set<string>();
    if (originJSON) {
      originJSON.order.forEach((sectionId) => {
        const section = originJSON.sections[sectionId];
        const {
          settings: sectionSettings,
          blocks,
          block_order,
        } = section || {};
        if (typeof sectionSettings === 'object') {
          Object.keys(sectionSettings).forEach((settingKey) => {
            if (
              typeof sectionSettings[settingKey] === 'string' &&
              sectionSettings[settingKey].startsWith('shopify://shop_images/')
            ) {
              imagesSet.add(
                sectionSettings[settingKey].replace(
                  'shopify://shop_images/',
                  ''
                )
              );
            }
          });
        }
        if (typeof blocks === 'object' && Array.isArray(block_order)) {
          block_order.forEach((blockId) => {
            const block = blocks[blockId];
            const { settings: blockSettings } = block || {};
            if (typeof blockSettings === 'object') {
              Object.keys(blockSettings).forEach((blockSettingKey) => {
                if (
                  typeof blockSettings[blockSettingKey] === 'string' &&
                  blockSettings[blockSettingKey].startsWith(
                    'shopify://shop_images/'
                  )
                ) {
                  imagesSet.add(
                    blockSettings[blockSettingKey].replace(
                      'shopify://shop_images/',
                      ''
                    )
                  );
                }
              });
            }
          });
        }
      });
    }
    return Array.from(imagesSet);
  }, [originJSON]);

  return (
    <Dialog onOpenChange={handleDialogOpen}>
      <DialogTrigger>{props.children}</DialogTrigger>
      <DialogContent className="w-3/4 sm:!max-w-none ">
        <DialogHeader>
          <DialogTitle>所有图片</DialogTitle>
          <DialogDescription>已过滤重复项</DialogDescription>
        </DialogHeader>
        <ItemGroup className="grid gap-2 grid-cols-4 overflow-auto">
          {allImages.map((name) => (
            <Item
              key={name}
              variant="outline"
              className={`${copyed.has(name) ? 'bg-completed-bg' : ''} cursor-copy`}
              onClick={() => {
                handleCopy(name);
              }}
            >
              <ItemContent>
                <ItemTitle>
                  <Copy />
                  {name}
                </ItemTitle>
              </ItemContent>
            </Item>
          ))}
        </ItemGroup>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">取消</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default TranslateImageExtract;
