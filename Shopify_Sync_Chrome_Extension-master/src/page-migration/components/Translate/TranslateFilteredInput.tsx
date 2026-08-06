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
import { Textarea } from '@/components/ui/textarea';
import { ListFilter } from 'lucide-react';
import { useState } from 'react';
import { useStore } from '../../store';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

const TranslateOriginInput = () => {
  const { filterdKeys, setFilterdKeys } = useStore();
  const [value, setValue] = useState(filterdKeys);

  const handleDialogOpen = (open: boolean) => {
    if (open) {
      setValue(filterdKeys);
    }
  };

  return (
    <Dialog onOpenChange={handleDialogOpen}>
      <TooltipProvider>
        <Tooltip>
          <DialogTrigger asChild>
            <TooltipTrigger asChild>
              <Button variant="outline">
                <ListFilter />
              </Button>
            </TooltipTrigger>
          </DialogTrigger>
          <TooltipContent>过滤</TooltipContent>
        </Tooltip>
      </TooltipProvider>
      <DialogContent className="w-[800px] sm\:max-w-3lg">
        <DialogHeader>
          <DialogTitle>输入默认过滤的关键字</DialogTitle>
          <DialogDescription>
            <ul className="space-y-1 text-sm text-muted-foreground">
              <li>
                包含：<code className="px-1 rounded bg-muted">title</code>
              </li>
              <li>
                精确：<code className="px-1 rounded bg-muted">[title]</code>
              </li>
              <li>
                section整体:
                <code className="px-1 rounded bg-muted">
                  [sectionType:common-settings]
                </code>
              </li>
              <li>
                section参数:
                <code className="px-1 rounded bg-muted">
                  [sectionType:common-media][title]
                </code>
              </li>
              <li>
                block参数:
                <code className="px-1 rounded bg-muted">
                  [sectionType:common-media][blockType:image][title]
                </code>
              </li>
            </ul>
          </DialogDescription>
        </DialogHeader>
        <Textarea
          className="h-full max-h-128"
          value={value.join('\n')}
          onChange={(e) => {
            const arr = e.target.value.split('\n');
            setValue(arr);
          }}
        />
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">取消</Button>
          </DialogClose>
          <DialogClose asChild>
            <Button onClick={() => setFilterdKeys(value)} type="submit">
              保存
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default TranslateOriginInput;
