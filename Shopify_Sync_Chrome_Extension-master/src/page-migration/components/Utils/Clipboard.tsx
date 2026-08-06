import { Item, ItemContent, ItemTitle } from '@/components/ui/item';
import { Textarea } from '@/components/ui/textarea';
import { copy, formatClipboardValue } from '@/lib/utils';
import { Copy } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useStore } from '../../store';
import { Button } from '@/components/ui/button';

const Clipboard = () => {
  const { clipboard, handleClipboardChange } = useStore();
  const [copyed, setCopied] = useState(new Set());

  useEffect(() => {
    setCopied(new Set());
  }, [clipboard]);

  const handleCopy = (line: string) => {
    const newSet = new Set(copyed);
    newSet.add(line);
    setCopied(newSet);
    copy('success', line);
  };

  const formatValue = formatClipboardValue(clipboard || '');
  return (
    <div className="flex flex-col gap-2">
      <Textarea
        value={clipboard}
        placeholder="去掉头尾双引号和制表符，按换行分割字符串，点击每行可复制"
        onFocus={(e) => e.target.select()}
        onChange={(e) => {
          handleClipboardChange(e.target.value);
        }}
      />
      {formatValue.map((line, index) => {
        return (
          <Item
            variant="outline"
            key={index}
            className={`cursor-copy ${copyed.has(line) ? 'bg-completed-bg' : ''}`}
            onClick={() => {
              handleCopy(line);
            }}
          >
            <ItemContent>
              <ItemTitle>
                <Button variant="ghost" size="sm">
                  <Copy />
                </Button>
                {line}
              </ItemTitle>
            </ItemContent>
          </Item>
        );
      })}
    </div>
  );
};

export default Clipboard;
