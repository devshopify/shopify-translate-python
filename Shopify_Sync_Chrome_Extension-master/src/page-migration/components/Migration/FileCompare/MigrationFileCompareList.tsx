import { Button } from '@/components/ui/button';
import { ButtonGroup } from '@/components/ui/button-group';
import { Tip } from '@/components/ui/tooltip';
import { readProjectTextFile } from '@/page-migration/service/local/projectHandles';
import { useStore } from '@/page-migration/store';
import { RefreshCw } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import MigrationRuleInput from '../MigrationRuleInput';
import MigrationFileCompare, {
  type MigrationCompareFile,
} from './MigrationFileCompare';

type MigrationCompareItem = MigrationCompareFile & {
  compareKey: string;
  targetProjectId: string;
  targetProjectName: string;
};

const getCompareStatus = (
  sourceText: string | undefined,
  targetText: string | undefined
): MigrationCompareFile['status'] => {
  if (sourceText === undefined) return 'error';
  if (targetText === undefined) return 'missing-target';
  if (sourceText === targetText) return 'unchanged';
  return 'modified';
};

const MigrationFileCompareList = () => {
  const {
    projects,
    sourceProjectId,
    targetProjectIds,
    migrationSelectedFilePathsByProjectId,
    toggleMigrationSelectedFilePath,
  } = useStore();
  const [collapsedFilePaths, setCollapsedFilePaths] = useState<Set<string>>(
    () => new Set()
  );
  const [files, setFiles] = useState<MigrationCompareItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const selectedFilePaths = useMemo(
    () =>
      sourceProjectId
        ? [
            ...new Set(
              migrationSelectedFilePathsByProjectId[sourceProjectId] || []
            ),
          ].sort((a, b) => a.localeCompare(b))
        : [],
    [migrationSelectedFilePathsByProjectId, sourceProjectId]
  );

  const sourceProjectName =
    projects.find((project) => project.id === sourceProjectId)?.name ||
    '源项目';
  const targetProjects = useMemo(
    () =>
      targetProjectIds
        .map((id) => projects.find((project) => project.id === id))
        .filter(
          (project): project is NonNullable<typeof project> =>
            project !== undefined
        ),
    [projects, targetProjectIds]
  );
  const targetCount = targetProjectIds.length;

  useEffect(() => {
    if (!sourceProjectId || !targetProjects.length || !selectedFilePaths.length) {
      setFiles([]);
      setCollapsedFilePaths(new Set());
      return;
    }

    let active = true;
    setLoading(true);

    const sourceTextByPath = new Map<string, Promise<string | undefined>>();
    const readSourceText = (path: string) => {
      const cached = sourceTextByPath.get(path);
      if (cached) return cached;
      const promise = readProjectTextFile(sourceProjectId, path);
      sourceTextByPath.set(path, promise);
      return promise;
    };

    Promise.all(
      targetProjects.flatMap((targetProject) =>
        selectedFilePaths.map(async (path) => {
          const [sourceText, targetText] = await Promise.all([
            readSourceText(path),
            readProjectTextFile(targetProject.id, path),
          ]);
          const status = getCompareStatus(sourceText, targetText);

          return {
            compareKey: `${targetProject.id}:${path}`,
            error: status === 'error' ? '无法读取源项目文件' : undefined,
            path,
            sourceText: sourceText || '',
            status,
            targetProjectId: targetProject.id,
            targetProjectName:
              targetProject.name ||
              targetProject.verifiedDirectoryName ||
              targetProject.path ||
              '待迁移项目',
            targetText: targetText || '',
          } satisfies MigrationCompareItem;
        })
      )
    )
      .then((nextFiles) => {
        if (!active) return;
        setFiles(nextFiles);
        setCollapsedFilePaths(
          new Set(
            nextFiles
              .filter(
                (file) =>
                  file.status === 'unchanged' ||
                  file.status === 'missing-target'
              )
              .map((file) => file.compareKey)
          )
        );
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [reloadKey, selectedFilePaths, sourceProjectId, targetProjects]);

  const summary = useMemo(
    () => ({
      error: files.filter((file) => file.status === 'error').length,
      modified: files.filter((file) => file.status === 'modified').length,
      missingTarget: files.filter((file) => file.status === 'missing-target')
        .length,
      unchanged: files.filter((file) => file.status === 'unchanged').length,
    }),
    [files]
  );

  const setFileCollapsed = (path: string, collapsed: boolean) => {
    setCollapsedFilePaths((current) => {
      const next = new Set(current);
      if (collapsed) {
        next.add(path);
      } else {
        next.delete(path);
      }
      return next;
    });
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-hidden">
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0 border rounded-md flex-1 self-stretch pl-3 flex items-center">
          <div className="text-xs text-muted-foreground">
            已选 {selectedFilePaths.length} · 差异 {summary.modified} · 新增文件{' '}
            {summary.missingTarget} · 无差异 {summary.unchanged}
            {summary.error ? ` · 失败 ${summary.error}` : ''}
            {targetCount ? ` · 待迁移项目 ${targetCount}` : ''}
          </div>
        </div>

        <ButtonGroup className="shrink-0">
          <MigrationRuleInput />
          <Tip content="重新读取源项目和待迁移项目文件">
            <Button
              type="button"
              variant="outline"
              onClick={() => setReloadKey((value) => value + 1)}
              disabled={loading}
            >
              <RefreshCw className={loading ? 'animate-spin' : undefined} />
            </Button>
          </Tip>
        </ButtonGroup>
      </div>

      <div className="min-h-0 flex-1 space-y-2 overflow-y-auto overscroll-contain">
        {!sourceProjectId || !targetProjectIds.length ? (
          <div className="flex min-h-full items-center justify-center bg-muted/20 p-8 text-sm text-muted-foreground">
            选择源项目和待迁移项目后查看文件对比
          </div>
        ) : null}

        {sourceProjectId && targetProjectIds.length > 0 && !selectedFilePaths.length ? (
          <div className="flex min-h-full items-center justify-center bg-muted/20 p-8 text-sm text-muted-foreground">
            从右侧文件树勾选需要对比的文件
          </div>
        ) : null}

        {loading && !files.length ? (
          <div className="bg-muted/20 p-8 text-center text-sm text-muted-foreground">
            正在读取文件...
          </div>
        ) : null}

        {files.map((file) => (
          <MigrationFileCompare
            key={file.compareKey}
            file={file}
            sourceProjectName={sourceProjectName}
            targetProjectName={file.targetProjectName}
            showTargetProjectBadge={targetCount > 1}
            selected={selectedFilePaths.includes(file.path)}
            onSelectedChange={() => {
              if (sourceProjectId) {
                toggleMigrationSelectedFilePath(sourceProjectId, file.path);
              }
            }}
            collapsed={collapsedFilePaths.has(file.compareKey)}
            onCollapsedChange={(collapsed) =>
              setFileCollapsed(file.compareKey, collapsed)
            }
          />
        ))}
      </div>
    </div>
  );
};

export default MigrationFileCompareList;
