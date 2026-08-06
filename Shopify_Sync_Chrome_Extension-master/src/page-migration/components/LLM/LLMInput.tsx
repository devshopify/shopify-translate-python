import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupTextarea,
} from '@/components/ui/input-group';
import { Label } from '@/components/ui/label.tsx';
import { fetchLLMStatus } from '@/page-migration/service/llm/service';
import { LoaderCircle } from 'lucide-react';
import type React from 'react';
import { useState } from 'react';
import { useStore } from '../../store';
import type { LLMParams } from '../../store/model';
import { TestPrompt } from './LLMPromptField';

const LLMInput: React.FC<{ children: React.ReactNode }> = (props) => {
  const { llmParams, setLLMParams } = useStore();
  const [loading, setLoading] = useState(false);

  const handleParamsChange = (key: keyof LLMParams, value: string | boolean) => {
    const newParams = { ...(llmParams || {}), [key]: value };
    if (key !== 'status') {
      newParams.status = false;
    }
    setLLMParams(newParams);
  };

  const handleLLMTestClick = async () => {
    setLoading(true);
    const result = await fetchLLMStatus(llmParams!);
    handleParamsChange('status', result);
    setLoading(false);
  };

  return (
    <Dialog>
      <DialogTrigger>{props.children}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>输入请求参数</DialogTitle>
           <DialogDescription>修改参数后需要重新尝试连接</DialogDescription>
        </DialogHeader>
        <InputGroup>
          <InputGroupInput
            value={llmParams?.url || ''}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
              handleParamsChange('url', e.target.value);
            }}
          />
          <InputGroupAddon align="block-start">
            <Label className="flex-1 justify-start">URL:</Label>
          </InputGroupAddon>
        </InputGroup>
        <InputGroup>
          <InputGroupInput
            value={llmParams?.method || ''}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
              handleParamsChange('method', e.target.value);
            }}
          />
          <InputGroupAddon align="block-start">
            <Label className="flex-1 justify-start">Method:</Label>
          </InputGroupAddon>
        </InputGroup>
        <InputGroup>
          <InputGroupInput
            value={llmParams?.responsePath || ''}
            onChange={(e) => {
              handleParamsChange('responsePath', e.target.value);
            }}
          />
          <InputGroupAddon align="block-start">
            <Label className="justify-start">Response Path:</Label>
          </InputGroupAddon>
        </InputGroup>
        <InputGroup>
          <InputGroupTextarea
            value={llmParams?.headers || ''}
            onChange={(e) => {
              handleParamsChange('headers', e.target.value);
            }}
          />
          <InputGroupAddon align="block-start">
            <Label className="justify-start">Headers:</Label>
          </InputGroupAddon>
        </InputGroup>
        <InputGroup>
          <InputGroupTextarea
            value={llmParams?.body || ''}
            onChange={(e) => {
              handleParamsChange('body', e.target.value);
            }}
          />
          <InputGroupAddon align="block-start">
            <Label className="justify-start">Body:</Label>
          </InputGroupAddon>
        </InputGroup>
        <TestPrompt />
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">关闭</Button>
          </DialogClose>
          <Button type="submit" onClick={handleLLMTestClick} disabled={loading}>
            {loading ? <LoaderCircle className="animate-spin" /> : '尝试连接'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default LLMInput;
