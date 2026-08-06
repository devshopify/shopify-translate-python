import {
  TreeView,
  type TreeDataItem,
  type TreeRenderItemParams,
} from '@/components/tree-view';
import { cn } from '@/lib/utils';
import type { TemplateReferenceNode } from '@/page-migration/service/local/templateReferences';
import { Check } from 'lucide-react';
import {
  getFileSuffixBadgeClassName,
  getFileSuffixLabel,
} from './fileTypeBadge';

type ReferenceTreeItem = TreeDataItem & {
  filePath: string;
  children?: ReferenceTreeItem[];
};

const buildReferenceTreeData = (
  nodes: TemplateReferenceNode[],
  parentId: string
): ReferenceTreeItem[] =>
  nodes.map((node, index) => {
    const itemId = `${parentId}:${index}:${node.filePath}`;
    return {
      id: itemId,
      name: node.filePath,
      filePath: node.filePath,
      children: node.children.length
        ? buildReferenceTreeData(node.children, itemId)
        : undefined,
    };
  });

const renderReferenceTreeItem = (
  selectedFilePaths: string[],
  params: TreeRenderItemParams,
  onFileToggle: (path: string) => void
) => {
  const filePath = (params.item as ReferenceTreeItem).filePath;
  const checked = selectedFilePaths.includes(filePath);
  const suffixLabel = getFileSuffixLabel(filePath);

  return (
    <div className="flex min-w-max items-center gap-2">
      <button
        type="button"
        aria-label={checked ? '取消选中文件' : '选中文件'}
        className={cn(
          'flex size-4 shrink-0 items-center justify-center rounded-[4px] border',
          checked
            ? 'border-primary bg-primary text-primary-foreground'
            : 'border-muted-foreground/30 bg-background'
        )}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          onFileToggle(filePath);
        }}
      >
        {checked ? <Check className="size-3" /> : null}
      </button>
      <span
        className={cn(
          'inline-flex h-5 shrink-0 items-center rounded border px-1.5 font-mono text-[10px] leading-none',
          getFileSuffixBadgeClassName(suffixLabel)
        )}
      >
        {suffixLabel}
      </span>
      <span className="whitespace-nowrap text-sm">{filePath}</span>
    </div>
  );
};

const ReferenceTree = ({
  nodes,
  selectedFilePaths,
  onFileToggle,
}: {
  nodes: TemplateReferenceNode[];
  selectedFilePaths: string[];
  onFileToggle: (path: string) => void;
}) => {
  const data = buildReferenceTreeData(nodes, 'root');

  return (
    <div className="overflow-auto">
      <TreeView
        data={data}
        className="h-full min-w-max"
        renderItem={(params) =>
          renderReferenceTreeItem(selectedFilePaths, params, onFileToggle)
        }
      />
    </div>
  );
};

export default ReferenceTree;
