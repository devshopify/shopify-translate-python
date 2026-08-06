import { Button } from '@/components/ui/button';
import { t } from '@/lib/utils';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { readProjectTextFile } from '@/page-migration/service/local/projectHandles';
import type React from 'react';
import { useState } from 'react';
import { useStore } from '../../store';
import ProjectManagerList from './ProjectManagerList';
import ProjectManagerSelectors from './ProjectManagerSelectors';

const ProjectManagerInput: React.FC<{ children: React.ReactNode }> = (
  props
) => {
  const { sourceProjectId, sourceTemplatePath, setOriginJSON } = useStore();
  const [replacingJson, setReplacingJson] = useState(false);

  const handleReplaceJson = async () => {
    if (!sourceProjectId || !sourceTemplatePath) {
      return;
    }

    setReplacingJson(true);
    try {
      const content = await readProjectTextFile(sourceProjectId, sourceTemplatePath);
      if (!content) {
        t('error', '读取模板 JSON 失败');
        return;
      }

      setOriginJSON(content);
      t('success', '已覆盖当前翻译 JSON');
    } finally {
      setReplacingJson(false);
    }
  };

  return (
    <Dialog>
      <DialogTrigger asChild>{props.children}</DialogTrigger>
      <DialogContent className="max-h-[80vh] overflow-auto flex flex-col">
        <DialogHeader className='shrink-0'>
          <DialogTitle>Shopify 项目管理</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col grow-1 overflow-auto gap-5">
          <section className="flex flex-col gap-3">
            <div className="flex flex-col gap-1">
              <div className="text-sm font-medium">项目列表</div>
            </div>
            <ProjectManagerList />
          </section>

          <section className="flex flex-col gap-3">
            <div className="flex flex-col gap-1">
              <div className="text-sm font-medium">迁移设置</div>
            </div>
            <ProjectManagerSelectors />
          </section>
        </div>

        <DialogFooter className='shrink-0'>
          <DialogClose asChild>
            <Button variant="outline">关闭</Button>
          </DialogClose>
          <Button
            variant="destructive"
            disabled={!sourceProjectId || !sourceTemplatePath || replacingJson}
            onClick={() => {
              void handleReplaceJson();
            }}
          >
            {replacingJson ? '读取中...' : '覆盖当前翻译 JSON'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ProjectManagerInput;
