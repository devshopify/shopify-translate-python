import { Button } from '@/components/ui/button';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from '@/components/ui/input-group';
import { Tip } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import { ChevronRight, Search } from 'lucide-react';
import { useState } from 'react';
import { useStore } from '../../../store';
import RuleReferencedFileTree from './RuleReferencedFileTree';
import SourceProjectFileTree from './SourceProjectFileTree';
import TemplateReferencedFileTree from './TemplateReferencedFileTree';

const FileTreeSection = ({
  title,
  children,
  defaultOpen = true,
  className,
  action,
}: {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
  className?: string;
  action?: React.ReactNode;
}) => {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <section className={cn('rounded-md border', className)}>
      <div className="flex items-center gap-2 px-4 py-2">
        <button
          type="button"
          className="flex min-w-0 flex-1 items-center gap-2 py-1 text-left"
          onClick={() => setOpen((value) => !value)}
        >
          <ChevronRight
            className={cn(
              'size-4 shrink-0 transition-transform',
              open && 'rotate-90'
            )}
          />
          <span className="truncate text-sm font-medium">{title}</span>
        </button>
        {action}
      </div>
      {open ? <div className="border-t">{children}</div> : null}
    </section>
  );
};

const FileTree = () => {
  const { templateReferenceViewMode, toggleTemplateReferenceViewMode } =
    useStore();
  const [searchValue, setSearchValue] = useState('');

  return (
    <aside className="flex min-h-0 w-96 shrink-0 flex-col gap-2 overflow-hidden">
      <InputGroup>
        <InputGroupInput
          value={searchValue}
          placeholder="搜索文件路径..."
          onChange={(e) => setSearchValue(e.target.value)}
        />
        <InputGroupAddon>
          <Search className="size-4" />
        </InputGroupAddon>
      </InputGroup>

      <div className="min-h-0 flex-1 space-y-2 overflow-y-auto overscroll-contain">
        <FileTreeSection
          title="JSON 引用文件"
          action={
            <Tip
              content={
                templateReferenceViewMode === 'path'
                  ? '当前按文件夹展示，点击切换为引用关系'
                  : '当前按引用关系展示，点击切换为文件夹'
              }
            >
              <Button
                type="button"
                size="sm"
                variant="ghost"
                className="h-7 px-2 text-xs text-muted-foreground"
                onClick={(e) => {
                  e.stopPropagation();
                  toggleTemplateReferenceViewMode();
                }}
              >
                {templateReferenceViewMode === 'path' ? '按文件夹' : '按引用关系'}
              </Button>
            </Tip>
          }
        >
          <TemplateReferencedFileTree searchValue={searchValue} />
        </FileTreeSection>

        <FileTreeSection title="路径关联文件">
          <RuleReferencedFileTree searchValue={searchValue} />
        </FileTreeSection>

        <FileTreeSection title="源项目全部文件">
          <SourceProjectFileTree searchValue={searchValue} />
        </FileTreeSection>
      </div>
    </aside>
  );
};

export default FileTree;
