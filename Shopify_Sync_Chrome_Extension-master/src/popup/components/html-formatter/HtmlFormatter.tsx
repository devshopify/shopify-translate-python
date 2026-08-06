import {
  InputGroup,
  InputGroupAddon,
  InputGroupTextarea,
  InputGroupInput,
} from '@/components/ui/input-group';
import { Button } from '@/components/ui/button.tsx';
import { Label } from '@/components/ui/label.tsx';
import { useStore } from '../../store';
import { Copy } from 'lucide-react';
import { copy } from '@/lib/utils';

const HtmlFormatter: React.FC = () => {
  const { htmlFormatter, htmlFormatterKeyUpdate, htmlFormatterValueUpdate } =
    useStore();

  const handleCopy = () => {
    if (htmlFormatter.data.value) {
      copy(
        'success',
        formatter(htmlFormatter.data.key, htmlFormatter.data.value)
      );
    } else {
      copy('error', '至少需要value');
    }
  };
  return (
    <div className="flex flex-col gap-2 h-full p-4">
      <InputGroup>
        <InputGroupInput
          value={htmlFormatter.data.key}
          onChange={(e) => htmlFormatterKeyUpdate(e.target.value)}
        />
        <InputGroupAddon align="block-start">
          <Label className="w-10 justify-start">Key:</Label>
        </InputGroupAddon>
      </InputGroup>

      <InputGroup className="flex-1 min-h-0">
        <InputGroupTextarea
          value={htmlFormatter.data.value}
          onChange={(e) => htmlFormatterValueUpdate(e.target.value)}
          className="h-full resize-none"
        />
        <InputGroupAddon align="block-start">
          <Label className="w-10 justify-start">Value:</Label>
        </InputGroupAddon>
      </InputGroup>

      <Button
        variant="outline"
        className="self-end shrink-0"
        onClick={handleCopy}
      >
        <Copy /> Copy
      </Button>
    </div>
  );
};

function formatter(key: string, value: string) {
  if (!value) return '';

  const escapedValue = JSON.stringify(value).slice(1, -1);

  if (!key) {
    return escapedValue;
  }

  const escapedKey = JSON.stringify(key).slice(1, -1);
  return `"${escapedKey}":"${escapedValue}"`;
}

export default HtmlFormatter;
