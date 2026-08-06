import {
  getTemplateReferenceTree,
  type TemplateReferenceNode,
  type TemplateReferenceResult,
} from '@/page-migration/service/local/templateReferences';
import { verifyProjectDirectoryPermission } from '@/page-migration/service/local/projectHandles';
import { LoaderCircle } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useStore } from '../../../store';
import PathTree from './PathTree';
import ReferenceTree from './ReferenceTree';

const TemplateReferencedFileTree = ({ searchValue }: { searchValue: string }) => {
  const {
    sourceProjectId,
    sourceTemplatePath,
    setProjectVerified,
    migrationSelectedFilePathsByProjectId,
    templateReferenceViewMode,
    toggleMigrationSelectedFilePath,
  } = useStore();
  const [loading, setLoading] = useState(false);
  const [permissionDenied, setPermissionDenied] = useState(false);
  const [referencedFiles, setReferencedFiles] = useState<string[]>([]);
  const [referenceTree, setReferenceTree] = useState<TemplateReferenceResult['tree']>([]);

  const selectedFilePaths = sourceProjectId
    ? migrationSelectedFilePathsByProjectId[sourceProjectId] || []
    : [];

  useEffect(() => {
    let cancelled = false;

    const loadReferencedFiles = async () => {
      if (!sourceProjectId || !sourceTemplatePath) {
        setReferencedFiles([]);
        setPermissionDenied(false);
        return;
      }

      setLoading(true);
      setPermissionDenied(false);

      const hasPermission = await verifyProjectDirectoryPermission(sourceProjectId);
      if (!hasPermission) {
        if (!cancelled) {
          setReferencedFiles([]);
          setPermissionDenied(true);
          setLoading(false);
          setProjectVerified(sourceProjectId, { verified: false });
        }
        return;
      }

      const result = await getTemplateReferenceTree(
        sourceProjectId,
        sourceTemplatePath
      );
      if (!cancelled) {
        setReferencedFiles(result.filePaths);
        setReferenceTree(result.tree);
        setLoading(false);
      }
    };

    void loadReferencedFiles();

    return () => {
      cancelled = true;
    };
  }, [
    setProjectVerified,
    sourceProjectId,
    sourceTemplatePath,
  ]);

  const filteredFilePaths = useMemo(() => {
    const keyword = searchValue.trim().toLowerCase();
    if (!keyword) {
      return referencedFiles;
    }

    return referencedFiles.filter((filePath) =>
      filePath.toLowerCase().includes(keyword)
    );
  }, [referencedFiles, searchValue]);

  const filteredReferenceTree = useMemo(() => {
    const keyword = searchValue.trim().toLowerCase();
    if (!keyword) {
      return referenceTree;
    }

    const filterNodes = (nodes: TemplateReferenceNode[]): TemplateReferenceNode[] =>
      nodes
        .map((node) => {
          const children = filterNodes(node.children);
          const matched = node.filePath.toLowerCase().includes(keyword);
          if (!matched && !children.length) {
            return undefined;
          }
          return {
            ...node,
            children,
          };
        })
        .filter((node): node is TemplateReferenceNode => Boolean(node));

    return filterNodes(referenceTree);
  }, [referenceTree, searchValue]);

  if (!sourceProjectId) {
    return (
      <div className="text-muted-foreground flex min-h-40 items-center justify-center border-dashed text-sm">
        请先在项目管理中选择源项目
      </div>
    );
  }

  if (!sourceTemplatePath) {
    return (
      <div className="text-muted-foreground flex min-h-40 items-center justify-center border-dashed text-sm">
        请先选择 Template JSON
      </div>
    );
  }

  if (loading) {
    return (
      <div className="text-muted-foreground flex min-h-40 items-center justify-center text-sm">
        <LoaderCircle className="mr-2 size-4 animate-spin" />
        正在解析 JSON 关联文件...
      </div>
    );
  }

  if (permissionDenied) {
    return (
      <div className="text-muted-foreground flex min-h-40 items-center justify-center border-dashed px-4 text-center text-sm">
        源项目目录权限已失效，请重新验证项目文件夹
      </div>
    );
  }

  const hasResult =
    templateReferenceViewMode === 'path'
      ? filteredFilePaths.length
      : filteredReferenceTree.length;

  if (!hasResult) {
    return (
      <div className="text-muted-foreground flex min-h-40 items-center justify-center border-dashed px-4 text-center text-sm">
        {referencedFiles.length ? '没有匹配的关联文件' : '当前 Template JSON 没有解析到关联文件'}
      </div>
    );
  }

  const handleFileToggle = (path: string) => {
    if (!sourceProjectId) return;
    toggleMigrationSelectedFilePath(sourceProjectId, path);
  };

  return templateReferenceViewMode === 'path' ? (
    <PathTree
      filePaths={filteredFilePaths}
      selectedFilePaths={selectedFilePaths}
      onFileToggle={handleFileToggle}
    />
  ) : (
    <ReferenceTree
      nodes={filteredReferenceTree}
      selectedFilePaths={selectedFilePaths}
      onFileToggle={handleFileToggle}
    />
  );
};

export default TemplateReferencedFileTree;
