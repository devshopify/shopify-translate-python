import {
  listProjectAllFiles,
  verifyProjectDirectoryPermission,
} from '@/page-migration/service/local/projectHandles';
import { LoaderCircle } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useStore } from '../../../store';
import PathTree from './PathTree';

const SourceProjectFileTree = ({ searchValue }: { searchValue: string }) => {
  const {
    sourceProjectId,
    setProjectVerified,
    migrationSelectedFilePathsByProjectId,
    toggleMigrationSelectedFilePath,
  } = useStore();
  const [loading, setLoading] = useState(false);
  const [permissionDenied, setPermissionDenied] = useState(false);
  const [projectFiles, setProjectFiles] = useState<string[]>([]);

  const selectedFilePaths = sourceProjectId
    ? migrationSelectedFilePathsByProjectId[sourceProjectId] || []
    : [];

  useEffect(() => {
    let cancelled = false;

    const loadProjectFiles = async () => {
      if (!sourceProjectId) {
        setProjectFiles([]);
        setPermissionDenied(false);
        return;
      }

      setLoading(true);
      setPermissionDenied(false);

      const hasPermission = await verifyProjectDirectoryPermission(sourceProjectId);
      if (!hasPermission) {
        if (!cancelled) {
          setProjectFiles([]);
          setPermissionDenied(true);
          setLoading(false);
          setProjectVerified(sourceProjectId, { verified: false });
        }
        return;
      }

      const files = await listProjectAllFiles(sourceProjectId);
      if (!cancelled) {
        setProjectFiles(files);
        setLoading(false);
      }
    };

    void loadProjectFiles();

    return () => {
      cancelled = true;
    };
  }, [sourceProjectId, setProjectVerified]);

  const filteredFilePaths = useMemo(() => {
    const keyword = searchValue.trim().toLowerCase();
    if (!keyword) {
      return projectFiles;
    }

    return projectFiles.filter((filePath) =>
      filePath.toLowerCase().includes(keyword)
    );
  }, [projectFiles, searchValue]);

  const content = (() => {
    if (!sourceProjectId) {
      return (
        <div className="text-muted-foreground flex min-h-40 items-center justify-center border-dashed text-sm">
          请先在项目管理中选择源项目
        </div>
      );
    }

    if (loading) {
      return (
        <div className="text-muted-foreground flex min-h-40 items-center justify-center text-sm">
          <LoaderCircle className="mr-2 size-4 animate-spin" />
          正在读取源项目文件...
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
          {projectFiles.length ? '没有匹配的文件' : '源项目中没有可用文件'}
        </div>
      );
    }

    return (
      <PathTree
        filePaths={filteredFilePaths}
        selectedFilePaths={selectedFilePaths}
        onFileToggle={(path) => {
          if (!sourceProjectId) return;
          toggleMigrationSelectedFilePath(sourceProjectId, path);
        }}
      />
    );
  })();

  return content;
};

export default SourceProjectFileTree;
