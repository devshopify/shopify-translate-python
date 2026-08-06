import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@/components/ui/drawer';
import { useStore } from '../../store';
import { ItemGroup } from '@/components/ui/item';
import MappingSingle from '../Mapping/MappingSingle';
import { Button } from '@/components/ui/button';
import { ChevronDown, ChevronUp, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

const TranslateCheckDrawer: React.FC<{
  container?: HTMLElement | null;
}> = ({ container }) => {
  const {
    mappingTranslations,
    translationCheckMapping,
    setTranslationCheckMapping,
  } = useStore();

  const [activeIndex, setActiveIndex] = useState(0);

  const groupRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!Array.isArray(translationCheckMapping)) return;
    if (translationCheckMapping.length === 0) return;

    setActiveIndex(0);
  }, [translationCheckMapping]);

  useEffect(() => {
    if (!Array.isArray(translationCheckMapping)) return;

    const id = translationCheckMapping[activeIndex];
    if (!id) return;

    const tryScroll = () => {
      const container = groupRef.current;
      if (!container) return;

      const el = container.querySelector(
        `#${CSS.escape(id)}`
      ) as HTMLElement | null;

      if (el) {
        el.scrollIntoView({
          behavior: 'smooth',
          block: 'center',
        });
      }
    };

    setTimeout(() => {
      tryScroll();
    }, 300);
  }, [translationCheckMapping, activeIndex]);

  return (
    <Drawer
      dismissible={false}
      modal={false}
      container={container}
      open={!!translationCheckMapping}
    >
      <DrawerTrigger></DrawerTrigger>
      <DrawerContent className="h-[300] absolute border-x-1 shadow-[0_-6px_16px_-6px_rgba(0,0,0,0.10),0_-2px_6px_-3px_rgba(0,0,0,0.06)]">
        <DrawerHeader className="p-2 flex flex-row">
          <DrawerTitle></DrawerTitle>
          <Button
            variant="ghost"
            onClick={() => setTranslationCheckMapping(false)}
            className="flex-1"
          >
            <X />
          </Button>
          {Array.isArray(translationCheckMapping) &&
            translationCheckMapping.length > 1 && (
              <div className="flex items-center gap-1">
                <Button
                  size="icon"
                  variant="ghost"
                  disabled={activeIndex === 0}
                  onClick={() => setActiveIndex((i) => Math.max(0, i - 1))}
                >
                  <ChevronUp className="w-4 h-4" />
                </Button>

                <span className="text-xs text-muted-foreground min-w-[48px] text-center">
                  {activeIndex + 1} / {translationCheckMapping.length}
                </span>

                <Button
                  size="icon"
                  variant="ghost"
                  disabled={activeIndex === translationCheckMapping.length - 1}
                  onClick={() =>
                    setActiveIndex((i) =>
                      Math.min(translationCheckMapping.length - 1, i + 1)
                    )
                  }
                >
                  <ChevronDown className="w-4 h-4" />
                </Button>
              </div>
            )}
        </DrawerHeader>
        <ItemGroup
          className="m-4 overflow-auto border rounded-md"
          ref={groupRef}
        >
          {(mappingTranslations || []).map((data, index) => {
            return (
              <div
                id={data.id}
                className={cn(
                  'transition-colors',
                  Array.isArray(translationCheckMapping) &&
                    data.id === translationCheckMapping[activeIndex] &&
                    'bg-primary/5'
                )}
              >
                <MappingSingle
                  key={data.id}
                  index={index}
                  {...data}
                  disabled={true}
                />
              </div>
            );
          })}
        </ItemGroup>
      </DrawerContent>
    </Drawer>
  );
};

export default TranslateCheckDrawer;
