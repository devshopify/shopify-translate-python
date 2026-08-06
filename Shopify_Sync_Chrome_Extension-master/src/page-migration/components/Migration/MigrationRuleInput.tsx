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
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { Waypoints } from 'lucide-react';
import { useState } from 'react';
import { useStore } from '../../store';

const MigrationRuleInput = () => {
  const { migrationReferenceRules, setMigrationReferenceRules } = useStore();
  const [value, setValue] = useState(migrationReferenceRules);

  const handleDialogOpen = (open: boolean) => {
    if (open) {
      setValue(migrationReferenceRules);
    }
  };

  return (
    <Dialog onOpenChange={handleDialogOpen}>
      <Tooltip>
        <TooltipTrigger asChild>
          <DialogTrigger asChild>
            <Button type="button" variant="outline" aria-label="关联路径">
              <Waypoints />
            </Button>
          </DialogTrigger>
        </TooltipTrigger>
        <TooltipContent>配置关联路径规则</TooltipContent>
      </Tooltip>
      <DialogContent className="w-[800px] sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>输入关联规则</DialogTitle>
          <DialogDescription>
            <ul className="space-y-1 text-sm text-muted-foreground">
              <li>
                <code className="rounded bg-muted px-1">
                  assets/[sectionType:common-settings][page_css].css
                </code>
              </li>
              <li>
                <code className="rounded bg-muted px-1">
                  assets/[sectionType:assets-import][blockType:css][css]
                </code>
              </li>
              <li>
                <code className="rounded bg-muted px-1">
                  assets/[sectionType:assets-import][blockType:js][js]
                </code>
              </li>
            </ul>
          </DialogDescription>
        </DialogHeader>
        <Textarea
          className="h-full max-h-128"
          value={value.join('\n')}
          onChange={(e) => {
            setValue(e.target.value.split('\n'));
          }}
        />
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">取消</Button>
          </DialogClose>
          <DialogClose asChild>
            <Button
              onClick={() =>
                setMigrationReferenceRules(
                  value.map((item) => item.trim()).filter(Boolean)
                )
              }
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

export default MigrationRuleInput;
