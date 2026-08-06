import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  listProjectTemplateJsonFiles,
  verifyProjectDirectoryPermission,
} from '@/page-migration/service/local/projectHandles';
import { useVirtualizer } from '@tanstack/react-virtual';
import { Check, ChevronDown, LoaderCircle, Search } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useStore } from '../../store';

const SELECT_EMPTY = '__empty__';

const ProjectManagerSelectors = () => {
  const {
    projects,
    sourceProjectId,
    sourceTemplatePath,
    targetProjectIds,
    setSourceProjectId,
    setProjectVerified,
    setSourceTemplatePath,
    toggleTargetProjectId,
  } = useStore();
  const [templateSearchValue, setTemplateSearchValue] = useState('');
  const [templateOptions, setTemplateOptions] = useState<string[]>([]);
  const [templateLoading, setTemplateLoading] = useState(false);
  const [templatePickerOpen, setTemplatePickerOpen] = useState(false);
  const [activeTemplateIndex, setActiveTemplateIndex] = useState(0);
  const templateListRef = useRef<HTMLDivElement>(null);

  const verifiedProjects = projects.filter((project) => project.verified);

  const sourceOptions = verifiedProjects.filter(
    (project) => !targetProjectIds.includes(project.id)
  );
  const targetOptions = verifiedProjects.filter(
    (project) => project.id !== sourceProjectId
  );
  const selectedTargetNames = targetOptions
    .filter((project) => targetProjectIds.includes(project.id))
    .map((project) => project.name || project.verifiedDirectoryName || project.path);

  useEffect(() => {
    let cancelled = false;

    const loadTemplates = async () => {
      if (!sourceProjectId || !templatePickerOpen) {
        setTemplateOptions([]);
        if (!templatePickerOpen) {
          setTemplateSearchValue('');
        }
        return;
      }

      setTemplateLoading(true);
      const hasPermission = await verifyProjectDirectoryPermission(sourceProjectId);
      if (!hasPermission) {
        if (!cancelled) {
          setTemplateOptions([]);
          setTemplateLoading(false);
          setProjectVerified(sourceProjectId, {
            verified: false,
          });
        }
        return;
      }

      const templates = await listProjectTemplateJsonFiles(sourceProjectId);
      if (!cancelled) {
        setTemplateOptions(templates);
        setTemplateLoading(false);
      }
    };

    void loadTemplates();

    return () => {
      cancelled = true;
    };
  }, [sourceProjectId, templatePickerOpen, setProjectVerified]);

  const filteredTemplateOptions = useMemo(() => {
    const keyword = templateSearchValue.trim().toLowerCase();
    if (!keyword) {
      return templateOptions;
    }
    return templateOptions.filter((template) =>
      template.toLowerCase().includes(keyword)
    );
  }, [templateOptions, templateSearchValue]);

  const selectTemplate = (template: string) => {
    setSourceTemplatePath(template);
    setTemplatePickerOpen(false);
  };

  const templateVirtualizer = useVirtualizer({
    count: filteredTemplateOptions.length,
    getScrollElement: () => templateListRef.current,
    estimateSize: () => 40,
    overscan: 8,
  });

  useEffect(() => {
    if (!filteredTemplateOptions.length) {
      setActiveTemplateIndex(0);
      return;
    }

    const selectedIndex = sourceTemplatePath
      ? filteredTemplateOptions.findIndex(
          (template) => template === sourceTemplatePath
        )
      : -1;

    setActiveTemplateIndex(selectedIndex >= 0 ? selectedIndex : 0);
  }, [filteredTemplateOptions, sourceTemplatePath]);

  const handleTemplateSearchKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (!filteredTemplateOptions.length) {
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveTemplateIndex((prev) => {
        const nextIndex =
          prev >= filteredTemplateOptions.length - 1 ? 0 : prev + 1;
        templateVirtualizer.scrollToIndex(nextIndex, {
          align: 'auto',
        });
        return nextIndex;
      });
      return;
    }

    if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveTemplateIndex((prev) => {
        const nextIndex =
          prev <= 0 ? filteredTemplateOptions.length - 1 : prev - 1;
        templateVirtualizer.scrollToIndex(nextIndex, {
          align: 'auto',
        });
        return nextIndex;
      });
      return;
    }

    if (e.key === 'Enter') {
      e.preventDefault();
      selectTemplate(filteredTemplateOptions[activeTemplateIndex]);
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-2">
          <div className="text-sm font-medium">源项目</div>
          <Select
            value={sourceProjectId || SELECT_EMPTY}
            onValueChange={(value) =>
              setSourceProjectId(value === SELECT_EMPTY ? undefined : value)
            }
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="选择源项目" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={SELECT_EMPTY}>未设置</SelectItem>
              {sourceOptions.map((project) => (
                <SelectItem key={project.id} value={project.id}>
                  {project.name || project.verifiedDirectoryName || project.path}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-col gap-2">
          <div className="text-sm font-medium">待迁移项目</div>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                type="button"
                variant="outline"
                className="w-full justify-between"
              >
                <span className="min-w-0 truncate">
                  {selectedTargetNames.length
                    ? selectedTargetNames.join(', ')
                    : '选择待迁移项目'}
                </span>
                <ChevronDown />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[360px] p-2" align="start">
              <div className="max-h-72 overflow-y-auto">
                {targetOptions.length ? (
                  targetOptions.map((project) => {
                    const checked = targetProjectIds.includes(project.id);
                    return (
                      <button
                        key={project.id}
                        type="button"
                        className="hover:bg-accent hover:text-accent-foreground flex w-full items-center gap-2 rounded-sm px-2 py-2 text-left text-sm"
                        onClick={() => toggleTargetProjectId(project.id)}
                      >
                        <span
                          className={cn(
                            'flex size-4 shrink-0 items-center justify-center rounded-[4px] border',
                            checked
                              ? 'border-primary bg-primary text-primary-foreground'
                              : 'border-muted-foreground/30 bg-background'
                          )}
                        >
                          {checked ? <Check className="size-3" /> : null}
                        </span>
                        <span className="min-w-0 truncate">
                          {project.name || project.verifiedDirectoryName || project.path}
                        </span>
                      </button>
                    );
                  })
                ) : (
                  <div className="text-muted-foreground px-3 py-6 text-center text-sm">
                    没有可选待迁移项目
                  </div>
                )}
              </div>
            </PopoverContent>
          </Popover>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <div className="text-sm font-medium">Template JSON</div>
        <Popover open={templatePickerOpen} onOpenChange={setTemplatePickerOpen}>
          <PopoverTrigger asChild>
            <Button
              type="button"
              variant="outline"
              className="w-full justify-between"
              disabled={!sourceProjectId}
            >
              <span className="flex min-w-0 items-center gap-2">
                <span className="truncate">
                  {sourceTemplatePath || '选择模板 JSON'}
                </span>
              </span>
              {templateLoading ? (
                <LoaderCircle className="animate-spin" />
              ) : (
                <ChevronDown />
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-[360px] p-3" align="start">
            <div className="flex flex-col gap-3">
              <div className="relative">
                <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
                <Input
                  value={templateSearchValue}
                  placeholder="筛选模板文件"
                  className="pl-9"
                  onChange={(e) => setTemplateSearchValue(e.target.value)}
                  onKeyDown={handleTemplateSearchKeyDown}
                />
              </div>
              <div
                ref={templateListRef}
                className="h-72 overflow-y-scroll overscroll-contain rounded-md border"
                onWheelCapture={(e) => e.stopPropagation()}
                onTouchMoveCapture={(e) => e.stopPropagation()}
              >
                {templateLoading ? (
                  <div className="text-muted-foreground flex min-h-32 items-center justify-center text-sm">
                    正在读取 template JSON...
                  </div>
                ) : filteredTemplateOptions.length ? (
                  <div
                    className="relative w-full"
                    style={{ height: `${templateVirtualizer.getTotalSize()}px` }}
                  >
                    {templateVirtualizer.getVirtualItems().map((virtualItem) => {
                      const index = virtualItem.index;
                      const template = filteredTemplateOptions[index];
                      const isActive = index === activeTemplateIndex;
                      const isSelected = template === sourceTemplatePath;

                      return (
                        <button
                          key={template}
                          type="button"
                          className={cn(
                            'absolute left-1 right-1 flex items-center gap-2 rounded-sm border border-transparent px-2 py-2 text-left text-sm',
                            'hover:bg-accent hover:text-accent-foreground',
                            isActive && 'bg-accent text-accent-foreground',
                            isSelected && 'font-medium',
                            isActive && isSelected && 'ring-ring/40 ring-2 ring-offset-0'
                          )}
                          style={{
                            height: `${virtualItem.size}px`,
                            transform: `translateY(${virtualItem.start}px)`,
                          }}
                          onClick={() => selectTemplate(template)}
                        >
                          <span className="min-w-0 flex-1 truncate">{template}</span>
                          {isSelected ? (
                            <Check className="size-4 shrink-0" />
                          ) : null}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-muted-foreground flex min-h-32 items-center justify-center px-4 text-sm">
                    {sourceProjectId
                      ? '没有匹配的 template JSON'
                      : '请先选择源项目'}
                  </div>
                )}
              </div>
            </div>
          </PopoverContent>
        </Popover>
      </div>
    </div>
  );
};

export default ProjectManagerSelectors;
