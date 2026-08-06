export interface TextNode {
  type: 'text';
  value: string;
}

export interface ElementNode {
  type: 'element';
  tag: string;
  start: string;
  end: string;
  children: ParseNode[];
}

export type ParseNode = TextNode | ElementNode;

const SELF_CLOSING_TAGS = new Set([
  'img',
  'input',
  'br',
  'hr',
  'meta',
  'link',
  'source',
  'area',
  'base',
  'col',
  'embed',
  'param',
  'track',
  'wbr',
]);

export function parseHTML(html: string): ParseNode[] {
  const stack: ElementNode[] = [];
  const result: ParseNode[] = [];

  const tagRegex = /<\/?([a-zA-Z0-9\-]+)(\s[^>]*)?>|<!--[\s\S]*?-->/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = tagRegex.exec(html)) !== null) {
    const [fullMatch, tagName] = match;
    const isEndTag = fullMatch.startsWith('</');
    const isComment = fullMatch.startsWith('<!--');
    const startIndex = match.index;

    // 处理文本节点
    if (startIndex > lastIndex) {
      let text = html.slice(lastIndex, startIndex);
      if (text.trim() !== '') {
        // 如果是script节点或者非空文本
        const parent = stack[stack.length - 1];
        if (parent) {
          // 合并相邻文本节点
          const prev = parent.children[parent.children.length - 1];
          if (prev?.type === 'text') {
            prev.value += text;
          } else {
            parent.children.push({ type: 'text', value: text });
          }
        } else {
          // 根级文本节点
          const prev = result[result.length - 1];
          if (prev?.type === 'text') {
            prev.value += text;
          } else {
            result.push({ type: 'text', value: text });
          }
        }
      }
    }

    lastIndex = tagRegex.lastIndex;

    if (isComment) continue;

    const tag = tagName?.toLowerCase() || '';
    const isSelfClosing =
      SELF_CLOSING_TAGS.has(tag) || fullMatch.endsWith('/>');

    if (!isEndTag) {
      const elementNode: ElementNode = {
        type: 'element',
        tag,
        start: fullMatch,
        end: isSelfClosing ? '' : `</${tag}>`,
        children: [],
      };

      if (stack.length > 0) {
        stack[stack.length - 1].children.push(elementNode);
      } else {
        result.push(elementNode);
      }

      if (!isSelfClosing) {
        stack.push(elementNode);
      }
    } else {
      // 结束标签
      // let found = false;
      for (let i = stack.length - 1; i >= 0; i--) {
        if (stack[i].tag === tag) {
          const node = stack[i];
          node.end = fullMatch;
          stack.splice(i);
          // found = true;
          break;
        }
      }
      // 未找到对应开始标签则忽略
    }
  }

  // 处理尾部文本
  if (lastIndex < html.length) {
    let text = html.slice(lastIndex);
    if (text.trim() !== '') {
      const parent = stack[stack.length - 1];
      if (parent) {
        const prev = parent.children[parent.children.length - 1];
        if (prev?.type === 'text') prev.value += text;
        else parent.children.push({ type: 'text', value: text });
      } else {
        const prev = result[result.length - 1];
        if (prev?.type === 'text') prev.value += text;
        else result.push({ type: 'text', value: text });
      }
    }
  }

  return result;
}

export function serialize(nodes: ParseNode[]): string {
  let result = '';

  function walk(n: ParseNode) {
    if (n.type === 'text') {
      result += n.value;
      return;
    }

    result += n.start;
    for (const c of n.children) walk(c);
    result += n.end;
  }

  for (const node of nodes) walk(node);
  return result;
}
