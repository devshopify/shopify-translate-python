import { Button } from '@/components/ui/button';
import { ButtonGroup } from '@/components/ui/button-group';
import { cn, t } from '@/lib/utils';
import {
  readProjectTextFile,
  writeProjectTextFile,
} from '@/page-migration/service/local/projectHandles';
import { useStore } from '@/page-migration/store';
import {
  FileJson,
  FileCheck,
  GitPullRequestArrow,
  LoaderCircle,
  MoveRight,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

const MigrationApplyButton = () => {
  const {
    projects,
    sourceProjectId,
    targetProjectIds,
    sourceTemplatePath,
    translatedJSON,
    migrationSelectedFilePathsByProjectId,
    migrationUseTranslatedJSON,
    setMigrationUseTranslatedJSON,
  } = useStore();
  const [migrating, setMigrating] = useState(false);

  const selectedFilePaths = useMemo(
    () =>
      sourceProjectId
        ? migrationSelectedFilePathsByProjectId[sourceProjectId] || []
        : [],
    [migrationSelectedFilePathsByProjectId, sourceProjectId]
  );

  const canUseTranslatedJSON =
    targetProjectIds.length === 1 &&
    Boolean(sourceTemplatePath && translatedJSON) &&
    selectedFilePaths.includes(sourceTemplatePath || '');
  const effectiveUseTranslatedJSON =
    targetProjectIds.length === 1 && migrationUseTranslatedJSON;

  useEffect(() => {
    if (targetProjectIds.length !== 1 && migrationUseTranslatedJSON) {
      setMigrationUseTranslatedJSON(false);
    }
  }, [
    migrationUseTranslatedJSON,
    setMigrationUseTranslatedJSON,
    targetProjectIds.length,
  ]);

  const disabled =
    !sourceProjectId ||
    !targetProjectIds.length ||
    !selectedFilePaths.length ||
    migrating;

  const sourceProjectName = projects.find(
    (project) => project.id === sourceProjectId
  )?.name;
  const targetProjectNames = projects
    .filter((project) => targetProjectIds.includes(project.id))
    .map((project) => project.name || project.verifiedDirectoryName || project.path);

  const projectInfo =
    sourceProjectName && targetProjectNames.length ? (
      <>
        ({sourceProjectName}
        <MoveRight />
        {targetProjectNames.join(', ')})
      </>
    ) : null;

  const handleMigrate = async () => {
    if (!sourceProjectId || !targetProjectIds.length || !selectedFilePaths.length) {
      return;
    }

    setMigrating(true);
    let successCount = 0;
    let failedCount = 0;

    try {
      for (const filePath of selectedFilePaths) {
        const shouldUseTranslatedJSON =
          targetProjectIds.length === 1 &&
          migrationUseTranslatedJSON &&
          filePath === sourceTemplatePath &&
          translatedJSON;
        const content = shouldUseTranslatedJSON
          ? `${JSON.stringify(translatedJSON, null, 2)}\n`
          : await readProjectTextFile(sourceProjectId, filePath);

        if (typeof content !== 'string') {
          failedCount += 1;
          continue;
        }

        for (const targetProjectId of targetProjectIds) {
          const written = await writeProjectTextFile(
            targetProjectId,
            filePath,
            content
          );
          if (written) {
            successCount += 1;
          } else {
            failedCount += 1;
          }
        }
      }

      if (failedCount) {
        t('error', `迁移完成：成功 ${successCount}，失败 ${failedCount}`);
      } else {
        t('success', `迁移完成：成功 ${successCount}`);
      }
    } finally {
      setMigrating(false);
    }
  };

  return (
    <ButtonGroup>
      <Button
        type="button"
        variant="outline"
        disabled={disabled}
        onClick={() => {
          void handleMigrate();
        }}
      >
        {migrating ? (
          <LoaderCircle className="animate-spin" />
        ) : (
          <GitPullRequestArrow />
        )}
        {effectiveUseTranslatedJSON
          ? '迁移并应用已翻译 JSON'
          : '迁移'}
        &nbsp;
        {projectInfo}
      </Button>
      <Button
        type="button"
        variant="outline"
        className={cn(
          'px-3',
          effectiveUseTranslatedJSON
            ? 'border-emerald-500/40 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:border-emerald-400/30 dark:bg-emerald-950/30 dark:text-emerald-400'
            : 'text-muted-foreground'
        )}
        disabled={!canUseTranslatedJSON || migrating}
        onClick={() =>
          setMigrationUseTranslatedJSON(!effectiveUseTranslatedJSON)
        }
      >
        {effectiveUseTranslatedJSON ? (
          <FileCheck className="size-4" />
        ) : (
          <FileJson className="size-4" />
        )}
      </Button>
    </ButtonGroup>
  );
};

export default MigrationApplyButton;
