import { getRuleReferenceFiles } from '@/page-migration/service/local/ruleReferences';
import { verifyProjectDirectoryPermission } from '@/page-migration/service/local/projectHandles';
import { LoaderCircle } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useStore } from '../../../store';
import PathTree from './PathTree';

const RuleReferencedFileTree = ({ searchValue }: { searchValue: string }) => {
  const {
    sourceProjectId,
    sourceTemplatePath,
    setProjectVerified,
    migrationReferenceRules,
    migrationSelectedFilePathsByProjectId,
    toggleMigrationSelectedFilePath,
  } = useStore();
  const [loading, setLoading] = useState(false);
  const [permissionDenied, setPermissionDenied] = useState(false);
  const [referencedFiles, setReferencedFiles] = useState<string[]>([]);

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

      const files = await getRuleReferenceFiles(
        sourceProjectId,
        sourceTemplatePath,
        migrationReferenceRules
      );
      if (!cancelled) {
        setReferencedFiles(files);
        setLoading(false);
      }
    };

    void loadReferencedFiles();

    return () => {
      cancelled = true;
    };
  }, [
    migrationReferenceRules,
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

  if (!migrationReferenceRules.length) {
    return (
      <div className="text-muted-foreground flex min-h-40 items-center justify-center border-dashed px-4 text-center text-sm">
        请先配置路径关联规则
      </div>
    );
  }

  if (loading) {
    return (
      <div className="text-muted-foreground flex min-h-40 items-center justify-center text-sm">
        <LoaderCircle className="mr-2 size-4 animate-spin" />
        正在解析路径关联文件...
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

  if (!filteredFilePaths.length) {
    return (
      <div className="text-muted-foreground flex min-h-40 items-center justify-center border-dashed px-4 text-center text-sm">
        {referencedFiles.length ? '没有匹配的关联文件' : '当前规则没有匹配到文件'}
      </div>
    );
  }

  return (
    <PathTree
      filePaths={filteredFilePaths}
      selectedFilePaths={selectedFilePaths}
      defaultExpandFirstLevel
      onFileToggle={(path) => {
        if (!sourceProjectId) return;
        toggleMigrationSelectedFilePath(sourceProjectId, path);
      }}
    />
  );
};

export default RuleReferencedFileTree;
