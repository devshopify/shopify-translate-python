import { Button } from '@/components/ui/button';
import { TextCursorInput } from 'lucide-react';
import LLMInput from './LLMInput';
import { useStore } from '@/page-migration/store';
import { cn } from '@/lib/utils';

const LLMButtons = () => {
  const { llmParams } = useStore();
  const status = llmParams.status;

  return (
    <LLMInput>
      <Button
        variant="outline"
        className={cn(
          'relative flex items-center gap-2 transition-colors',
          status &&
            `
            border-emerald-500/40
            bg-emerald-50
            text-emerald-700
            hover:bg-emerald-100
            dark:bg-emerald-950/30
            dark:text-emerald-400
            dark:border-emerald-400/30
          `
        )}
      >
        {status ? (
          <span className="relative ml-1 flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-50" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
          </span>
        ) : (
          <TextCursorInput />
        )}

        <span>{status ? 'LLM 已连接' : '连接 LLM'}</span>
      </Button>
    </LLMInput>
  );
};

export default LLMButtons;
