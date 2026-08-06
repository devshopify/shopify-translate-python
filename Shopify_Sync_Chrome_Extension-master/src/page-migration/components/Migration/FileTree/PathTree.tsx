import {
  TreeView,
  type TreeDataItem,
  type TreeRenderItemParams,
} from '@/components/tree-view';
import { cn } from '@/lib/utils';
import { Check, Folder, FolderOpen } from 'lucide-react';
import { useMemo } from 'react';
import {
  getFileSuffixBadgeClassName,
  getFileSuffixLabel,
} from './fileTypeBadge';

interface DraftTreeNode {
  id: string;
  name: string;
  isFile: boolean;
  children: Map<string, DraftTreeNode>;
}

const buildTreeData = (
  filePaths: string[]
): TreeDataItem[] => {
  const root = new Map<string, DraftTreeNode>();

  for (const filePath of filePaths) {
    const parts = filePath.split('/').filter(Boolean);
    let current = root;
    let currentPath = '';

    parts.forEach((part, index) => {
      currentPath = currentPath ? `${currentPath}/${part}` : part;
      const existing = current.get(part);
      const isFile = index === parts.length - 1;
      const node =
        existing ||
        ({
          id: currentPath,
          name: part,
          isFile,
          children: new Map<string, DraftTreeNode>(),
        } satisfies DraftTreeNode);

      node.isFile = node.isFile || isFile;
      current.set(part, node);
      current = node.children;
    });
  }

  const toTreeItems = (nodes: Map<string, DraftTreeNode>): TreeDataItem[] =>
    Array.from(nodes.values())
      .sort((a, b) => {
        if (a.isFile !== b.isFile) {
          return a.isFile ? 1 : -1;
        }
        return a.name.localeCompare(b.name);
      })
      .map((node) =>
        node.isFile
          ? {
              id: node.id,
              name: node.name,
            }
          : {
              id: node.id,
              name: node.name,
              icon: Folder,
              openIcon: FolderOpen,
              children: toTreeItems(node.children),
            }
      );

  return toTreeItems(root);
};

const renderTreeItem = (
  selectedFilePaths: string[],
  params: TreeRenderItemParams,
  onFileToggle: (path: string) => void
) => {
  const checked = params.isLeaf && selectedFilePaths.includes(params.item.id);
  const suffixLabel = getFileSuffixLabel(params.item.id);

  return (
    <div className="flex min-w-max items-center gap-2">
      {params.isLeaf ? (
        <>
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
              onFileToggle(params.item.id);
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
        </>
      ) : params.isOpen ? (
        <FolderOpen className="size-4 shrink-0" />
      ) : (
        <Folder className="size-4 shrink-0" />
      )}

      <span className="whitespace-nowrap text-sm">{params.item.name}</span>
    </div>
  );
};

const PathTree = ({
  filePaths,
  selectedFilePaths,
  onFileToggle,
  defaultExpandFirstLevel = false,
}: {
  filePaths: string[];
  selectedFilePaths: string[];
  onFileToggle: (path: string) => void;
  defaultExpandFirstLevel?: boolean;
}) => {
  const treeData = useMemo(() => buildTreeData(filePaths), [filePaths]);
  const firstLevelNodeIds = useMemo(
    () =>
      defaultExpandFirstLevel
        ? treeData
            .filter((item) => item.children?.length)
            .map((item) => item.id)
        : [],
    [defaultExpandFirstLevel, treeData]
  );

  return (
    <div className="overflow-auto">
      <TreeView
        data={treeData}
        defaultNodeIcon={Folder}
        initialExpandedItemIds={firstLevelNodeIds}
        className="h-full min-w-max"
        renderItem={(params) =>
          renderTreeItem(selectedFilePaths, params, onFileToggle)
        }
      />
    </div>
  );
};

export default PathTree;
