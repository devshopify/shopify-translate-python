import { Textarea } from '@/components/ui/textarea';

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
import { useState } from 'react';
import { useStore } from '../../store';

const TranslateOriginInput: React.FC<{ children: React.ReactNode }> = (
  props
) => {
  const { originJSON, setOriginJSON } = useStore();
  const [value, setValue] = useState(JSON.stringify(originJSON));

  const handleDialogOpen = (open: boolean) => {
    if (open) {
      setValue(JSON.stringify(originJSON));
    }
  };

  return (
    <Dialog onOpenChange={handleDialogOpen}>
      <DialogTrigger>
        {props.children}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>输入JSON</DialogTitle>
          <DialogDescription>
            修改原始JSON会导致已翻译的JSON丢失
          </DialogDescription>
        </DialogHeader>
        <Textarea
          className="h-[60vh]"
          value={value}
          onChange={(e) => setValue(e.target.value)}
        />
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">取消</Button>
          </DialogClose>
          <DialogClose asChild>
            <Button
              variant="destructive"
              onClick={() => setOriginJSON(value)}
              type="submit"
            >
              保存
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default TranslateOriginInput;
