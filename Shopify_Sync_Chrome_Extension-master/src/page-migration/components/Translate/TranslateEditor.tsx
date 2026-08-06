import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupTextarea,
} from '@/components/ui/input-group';
import { Item, ItemContent } from '@/components/ui/item';
import { GitCompareArrows } from 'lucide-react';
import type {
  ElementNode,
  ParseNode,
  TextNode,
} from '../../hooks/useParseHTML';

interface EditorProps {
  nodes: ParseNode[];
  originNodes?: ParseNode[];
  indent?: number;
  disabled?: boolean;
  isEditing?: boolean;
  value?: string;
  checked?: boolean;
  onChange?: (newNodes: ParseNode[]) => void;
  onValueChange?: (newValue: string) => void;
}

export const ASTEditor: React.FC<EditorProps> = ({
  nodes,
  originNodes,
  disabled,
  isEditing,
  checked,
  value,
  onChange,
  onValueChange,
}) => {
  const updateNode = (index: number, newNode: ParseNode) => {
    const copy = [...nodes];
    if (newNode) {
      copy[index] = newNode;
    }
    onChange && onChange(copy);
  };

  return (
    <div className="flex-1 flex flex-col">
      {isEditing ? (
        <InputGroup>
          <InputGroupTextarea
            disabled={disabled}
            value={value}
            onFocus={(e) => e.target.select()}
            onChange={(e) => {
              const value = e.target.value || '\u200B';
              onValueChange && onValueChange(value);
            }}
          />
        </InputGroup>
      ) : (
        nodes.map((node, i) => {
          if (node.type === 'text') {
            const isDifferent =
              originNodes &&
              (originNodes?.[i] as TextNode)?.value !== node.value;
            return (
              <div
                className={`translate-input-container rounded-md ${checked ? 'bg-emerald-100 text-emerald-700' : isDifferent ? 'bg-amber-100 text-amber-700' : ''}`}
                key={i}
              >
                <InputGroup>
                  <InputGroupInput
                    disabled={disabled}
                    value={node.value}
                    onFocus={(e) => e.target.select()}
                    onChange={(e) => {
                      const value = e.target.value || '\u200B';
                      updateNode(i, { ...node, value: value });
                    }}
                  />
                  {isDifferent && (
                    <InputGroupAddon align="inline-end">
                      <InputGroupButton className="bg-amber-100" size="icon-xs">
                        <GitCompareArrows className="text-amber-700" />
                      </InputGroupButton>
                    </InputGroupAddon>
                  )}
                </InputGroup>
              </div>
            );
          }

          const isStartDifferent =
            originNodes &&
            (originNodes?.[i] as ElementNode)?.start !== node.start;

          const isEndDifferent =
            originNodes && (originNodes?.[i] as ElementNode)?.end !== node.end;

          return (
            <div className="translate-html-container" key={i}>
              <Item variant="default" className="pt-0 pb-0">
                <ItemContent>
                  <div
                    className={`text-sm whitespace-pre-wrap wrap-anywhere break-normal ${isStartDifferent ? 'text-amber-700' : 'text-muted-foreground'}`}
                  >
                    {node.start}
                  </div>

                  <ASTEditor
                    nodes={node.children}
                    originNodes={(originNodes?.[i] as ElementNode)?.children}
                    disabled={
                      disabled || node.tag === 'script' || node.tag === 'style'
                    }
                    checked={checked}
                    onChange={(newChildren) => {
                      updateNode(i, { ...node, children: newChildren });
                    }}
                  />

                  <div
                    className={`text-sm whitespace-pre-wrap wrap-anywhere break-normal ${isEndDifferent ? 'text-amber-700' : 'text-muted-foreground'}`}
                  >
                    {node.end}
                  </div>
                </ItemContent>
              </Item>
            </div>
          );
        })
      )}
    </div>
  );
};
