import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tip } from '@/components/ui/tooltip';
import { copy } from '@/lib/utils';
import { buildFilterKey } from '@/page-migration/hooks/useSettingKeyFilter';
import _ from 'lodash';
import { ChevronRight, Copy } from 'lucide-react';

const TranslateSingleHeader: React.FC<{
  path: string;
  settingKey: string;
  sectionId: string;
  sectionType: string;
  blockType?: string;
  blockId?: string;
}> = ({ path, sectionType, blockType, settingKey }) => {
  return (
    <div className="flex gap-2 items-center">
      <Tip content="复制过滤关键字">
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => {
            copy(
              'success',
              buildFilterKey({ settingKey, sectionType, blockType })
            );
          }}
        >
          <Copy />
        </Button>
      </Tip>
      <div className="flex items-center">
        <Tip content="复制">
          <Badge
            variant="secondary"
            onClick={() => copy('success', sectionType)}
            className="cursor-pointer"
          >
            {sectionType}
          </Badge>
        </Tip>

        {blockType && (
          <>
            <ChevronRight className="w-3 h-3 opacity-50" />
            <Tip content="复制">
              <Badge
                variant="secondary"
                className="cursor-pointer"
                onClick={() => copy('success', blockType)}
              >
                {blockType}
              </Badge>
            </Tip>
          </>
        )}
      </div>

      <Tip content="复制">
        <div
          className="text-sm font-semibold text-foreground m-0 cursor-pointer"
          onClick={() => copy('success', settingKey)}
        >
          {settingKey}
        </div>
      </Tip>

      <span className="text-xs text-muted-foreground/40 truncate">
        {path.split('.').map((t, i) => {
          return (
            <span>
              {i !== 0 && '.'}
              {t === 'sections' || t === 'settings' || t === 'blocks' ? (
                t
              ) : (
                <Tip content="复制">
                  <span
                    className="hover:text-primary cursor-pointer"
                    onClick={() => copy('success', t)}
                  >
                    {t}
                  </span>
                </Tip>
              )}
            </span>
          );
        })}
      </span>
    </div>
  );
};

export default TranslateSingleHeader;
