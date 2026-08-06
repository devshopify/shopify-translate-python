import { Button } from '@/components/ui/button';
import { InputGroup, InputGroupInput } from '@/components/ui/input-group';
import { Separator } from '@/components/ui/separator';
import { cn, t } from '@/lib/utils';
import { Check, FolderOpen, LoaderCircle, Minus, Plus } from 'lucide-react';
import { useState } from 'react';
import {
  removeProjectDirectoryHandle,
  saveProjectDirectoryHandle,
} from '../../service/local/projectHandles';
import { useStore } from '../../store';

const REQUIRED_THEME_DIRS = ['assets', 'sections', 'snippets', 'templates'];

type DirectoryPickerWindow = Window &
  typeof globalThis & {
    showDirectoryPicker?: (options?: {
      mode?: 'read' | 'readwrite';
    }) => Promise<FileSystemDirectoryHandle>;
  };

const validateShopifyDirectory = async (handle: FileSystemDirectoryHandle) => {
  const checks = await Promise.all(
    REQUIRED_THEME_DIRS.map(async (dir) => {
      try {
        await handle.getDirectoryHandle(dir);
        return true;
      } catch {
        return false;
      }
    })
  );

  return checks.every(Boolean);
};

const ProjectManagerList = () => {
  const {
    projects,
    addProject,
    removeSelectedProject,
    selectProject,
    updateProject,
    setProjectVerified,
  } = useStore();
  const [verifyingId, setVerifyingId] = useState<string>();

  const selectedProjectId = projects.find((project) => project.selected)?.id;

  const handleVerifyClick = async (projectId: string) => {
    const showDirectoryPicker = (window as DirectoryPickerWindow)
      .showDirectoryPicker;

    if (typeof showDirectoryPicker !== 'function') {
      t('error', '当前浏览器不支持目录验证');
      return;
    }

    setVerifyingId(projectId);
    try {
      const handle = await showDirectoryPicker({
        mode: 'read',
      });
      updateProject(projectId, 'path', handle.name);
      const isValid = await validateShopifyDirectory(handle);
      if (!isValid) {
        await removeProjectDirectoryHandle(projectId);
        setProjectVerified(projectId, {
          verified: false,
          verifiedDirectoryName: handle.name,
        });
        t('error', '该目录缺少 Shopify 主题核心文件夹');
        return;
      }

      await saveProjectDirectoryHandle(projectId, handle);
      setProjectVerified(projectId, {
        verified: true,
        verifiedDirectoryName: handle.name,
      });
      t('success', 'Shopify 项目目录验证成功');
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        return;
      }
      await removeProjectDirectoryHandle(projectId);
      setProjectVerified(projectId, {
        verified: false,
      });
      t('error', '目录验证失败');
    } finally {
      setVerifyingId(undefined);
    }
  };

  return (
    <div className="overflow-hidden rounded-lg border">
      <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] bg-muted/40 text-sm font-medium">
        <div className="px-4 py-3">项目名称</div>
        <div className="border-l px-4 py-3">项目文件夹</div>
      </div>
      <Separator />
      <div className="max-h-70 overflow-auto">
        {projects.length ? (
          projects.map((project, index) => (
            <div key={project.id}>
              {index > 0 && <Separator />}
              <div
                role="button"
                tabIndex={0}
                className={cn(
                  'grid w-full grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] text-left transition-colors',
                  project.selected && 'bg-accent/60'
                )}
                onClick={() => selectProject(project.id)}
                onKeyDown={(e) => {
                  if (e.currentTarget !== e.target) {
                    return;
                  }
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    selectProject(project.id);
                  }
                }}
              >
                <div className="px-4 py-3">
                  <InputGroup className="h-10">
                    <InputGroupInput
                      value={project.name}
                      placeholder="项目名称"
                      onClick={(e) => e.stopPropagation()}
                      onKeyDown={(e) => e.stopPropagation()}
                      onChange={(e) => {
                        updateProject(project.id, 'name', e.target.value);
                      }}
                    />
                  </InputGroup>
                </div>
                <div className="border-l px-4 py-3">
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      className="shrink-0 grow-1 justify-start"
                      disabled={verifyingId === project.id}
                      onClick={(e) => {
                        e.stopPropagation();
                        void handleVerifyClick(project.id);
                      }}
                    >
                      {verifyingId === project.id ? (
                        <LoaderCircle className="animate-spin" />
                      ) : (
                        <FolderOpen />
                      )}
                      {project.path || '选择'}
                    </Button>
                    {project.verified ? (
                      <div
                        className="
                          inline-flex h-10 shrink-0 items-center gap-1 rounded-md border
                          border-emerald-500/40 bg-emerald-50 px-3 text-sm
                          text-emerald-700 dark:border-emerald-400/30
                          dark:bg-emerald-950/30 dark:text-emerald-400
                        "
                      >
                        <Check />
                        已验证
                      </div>
                    ) : null}
                  </div>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="flex min-h-40 items-center justify-center px-4 text-sm text-muted-foreground">
            暂无项目，点击下方 + 添加
          </div>
        )}
      </div>
      <Separator />
      <div className="flex items-center gap-2 px-4 py-2">
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={addProject}
          aria-label="新增项目"
        >
          <Plus />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          disabled={!selectedProjectId}
          onClick={removeSelectedProject}
          aria-label="删除选中项目"
        >
          <Minus />
        </Button>
      </div>
    </div>
  );
};

export default ProjectManagerList;
