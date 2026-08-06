import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Check, ChevronRight } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  buildMigrationDiffHunks,
  type MigrationDiffLine,
  type MigrationDiffViewMode,
} from './migrationDiff';

export type MigrationCompareStatus =
  | 'modified'
  | 'unchanged'
  | 'missing-target'
  | 'error';

export interface MigrationCompareFile {
  path: string;
  status: MigrationCompareStatus;
  sourceText: string;
  targetText: string;
  error?: string;
}

const STATUS_LABEL: Record<MigrationCompareStatus, string> = {
  error: '读取失败',
  modified: '有差异',
  'missing-target': '新增文件',
  unchanged: '无差异',
};

const STATUS_CLASS_NAME: Record<MigrationCompareStatus, string> = {
  error: 'border-destructive/30 bg-destructive/10 text-destructive',
  modified:
    'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-300',
  'missing-target':
    'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-300',
  unchanged:
    'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-300',
};

const getCellClassName = (line: MigrationDiffLine, side: 'left' | 'right') => {
  if (line.type === 'context') return 'bg-background';
  if (line.type === 'replace') {
    return side === 'left'
      ? 'bg-red-50 text-red-950 dark:bg-red-950/20 dark:text-red-100'
      : 'bg-emerald-50 text-emerald-950 dark:bg-emerald-950/20 dark:text-emerald-100';
  }
  if (line.type === 'delete') {
    return side === 'left'
      ? 'bg-red-50 text-red-950 dark:bg-red-950/20 dark:text-red-100'
      : 'bg-muted/30';
  }
  return side === 'right'
    ? 'bg-emerald-50 text-emerald-950 dark:bg-emerald-950/20 dark:text-emerald-100'
    : 'bg-muted/30';
};

const getCellText = (line: MigrationDiffLine, side: 'left' | 'right') => {
  if (side === 'left') return line.leftText;
  return line.rightText;
};

const getLineNumber = (line: MigrationDiffLine, side: 'left' | 'right') => {
  if (side === 'left') return line.leftLineNumber;
  return line.rightLineNumber;
};

const DiffCell = ({
  line,
  side,
}: {
  line: MigrationDiffLine;
  side: 'left' | 'right';
}) => {
  const text = getCellText(line, side);
  const lineNumber = getLineNumber(line, side);

  return (
    <div
      className={cn(
        'grid min-w-0 grid-cols-[3.5rem_minmax(0,1fr)] border-r text-xs',
        getCellClassName(line, side)
      )}
    >
      <div className="select-none border-r px-2 py-1 text-right font-mono text-muted-foreground">
        {lineNumber || ''}
      </div>
      <pre className="min-h-6 whitespace-pre-wrap break-all px-2 py-1 font-mono leading-5">
        {text ?? ''}
      </pre>
    </div>
  );
};

const MigrationFileCompare = ({
  file,
  sourceProjectName,
  targetProjectName,
  showTargetProjectBadge,
  selected,
  onSelectedChange,
  collapsed,
  onCollapsedChange,
}: {
  file: MigrationCompareFile;
  sourceProjectName: string;
  targetProjectName: string;
  showTargetProjectBadge?: boolean;
  selected: boolean;
  onSelectedChange: (selected: boolean) => void;
  collapsed: boolean;
  onCollapsedChange: (collapsed: boolean) => void;
}) => {
  const [viewMode, setViewMode] = useState<MigrationDiffViewMode>('changes');
  const hunks = useMemo(
    () =>
      file.status === 'error'
        ? []
        : buildMigrationDiffHunks(
            file.targetText,
            file.sourceText,
            viewMode,
            3
          ),
    [file.sourceText, file.status, file.targetText, viewMode]
  );

  return (
    <section className="overflow-hidden rounded-md border bg-background">
      <div
        role="button"
        tabIndex={0}
        className={`flex min-w-0 cursor-pointer items-center gap-2 bg-muted/30 px-3 py-2 text-left ${collapsed ? '' : 'border-b'}`}
        onClick={() => onCollapsedChange(!collapsed)}
        onKeyDown={(e) => {
          if (e.target !== e.currentTarget) return;
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onCollapsedChange(!collapsed);
          }
        }}
      >
        <button
          type="button"
          aria-label={selected ? '取消选中文件' : '选中文件'}
          className={cn(
            'flex size-4 shrink-0 items-center justify-center rounded-[4px] border',
            selected
              ? 'border-primary bg-primary text-primary-foreground'
              : 'border-muted-foreground/30 bg-background'
          )}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onSelectedChange(!selected);
          }}
        >
          {selected ? <Check className="size-3" /> : null}
        </button>
        <Button
          type="button"
          size="icon-sm"
          variant="ghost"
          className="size-7 shrink-0"
          onClick={(e) => {
            e.stopPropagation();
            onCollapsedChange(!collapsed);
          }}
          title={collapsed ? '展开文件' : '收起文件'}
        >
          <ChevronRight
            className={cn(
              'size-4 transition-transform',
              !collapsed && 'rotate-90'
            )}
          />
        </Button>
        {showTargetProjectBadge ? (
          <Badge
            variant="outline"
            title={`迁移到 ${targetProjectName}`}
            className="max-w-48 shrink-0 truncate rounded-sm border-border bg-background px-1.5 py-0 text-[11px] font-normal text-muted-foreground"
          >
            {targetProjectName}
          </Badge>
        ) : null}
        <span className="min-w-0 flex-1 truncate font-mono text-xs font-medium">
          {file.path}
        </span>
        {!collapsed && file.status !== 'error' ? (
          <div className="flex shrink-0 rounded-md border bg-background p-0.5">
            <Button
              type="button"
              size="sm"
              variant={viewMode === 'changes' ? 'secondary' : 'ghost'}
              className="h-7 px-2 text-xs"
              onClick={(e) => {
                e.stopPropagation();
                setViewMode('changes');
              }}
            >
              仅变更块
            </Button>
            <Button
              type="button"
              size="sm"
              variant={viewMode === 'full' ? 'secondary' : 'ghost'}
              className="h-7 px-2 text-xs"
              onClick={(e) => {
                e.stopPropagation();
                setViewMode('full');
              }}
            >
              完整文件
            </Button>
          </div>
        ) : null}
        <Badge
          variant="outline"
          className={cn('rounded-md', STATUS_CLASS_NAME[file.status])}
        >
          {STATUS_LABEL[file.status]}
        </Badge>
      </div>

      {!collapsed ? (
        file.status === 'error' ? (
          <div className="px-3 py-6 text-sm text-destructive">
            {file.error || '读取文件失败'}
          </div>
        ) : (
          <div className="overflow-hidden">
            <div className="min-w-0">
              <div className="grid grid-cols-2 border-b bg-muted/20 text-xs font-medium text-muted-foreground">
                <div className="truncate border-r px-3 py-2">
                  {targetProjectName}
                </div>
                <div className="truncate px-3 py-2">{sourceProjectName}</div>
              </div>

              {hunks.length ? (
                hunks.map((hunk, index) => (
                  <div key={`${hunk.oldStart}-${hunk.newStart}-${index}`}>
                    {viewMode === 'changes' ? (
                      <div className="border-y bg-compare-bg/70 px-3 py-1 font-mono text-xs text-muted-foreground">
                        @@ -{hunk.oldStart},{hunk.oldLines} +{hunk.newStart},
                        {hunk.newLines} @@
                      </div>
                    ) : null}
                    {hunk.lines.map((line, lineIndex) => (
                      <div
                        key={`${index}-${lineIndex}`}
                        className="grid grid-cols-2"
                      >
                        <DiffCell line={line} side="left" />
                        <DiffCell line={line} side="right" />
                      </div>
                    ))}
                  </div>
                ))
              ) : (
                <div className="px-3 py-6 text-center text-sm text-muted-foreground">
                  没有差异
                </div>
              )}
            </div>
          </div>
        )
      ) : null}
    </section>
  );
};

export default MigrationFileCompare;
