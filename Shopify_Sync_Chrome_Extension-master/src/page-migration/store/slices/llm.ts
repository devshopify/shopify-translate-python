import { produce } from 'immer';
import type { LLMParams, RootState, SliceCreator } from '../model';

export type LLMSlice = Pick<RootState, 'llmParams' | 'setLLMParams'>;

export const createLLMSlice: SliceCreator<LLMSlice> = (set) => ({
  llmParams: {
    body: `{"prompt": "{{prompt}}"}`,
    prompts: {
      test: '请你检查自己是否正常工作。按照json格式输出{{outputSchema}}',
      structure:
        '你是一个文本结构化引擎。\n\n你的任务：\n1. 将输入的原始文案数组进行结构拆分。\n2. 按最小语义单元拆成多条记录。\n3. 保留原始标点、大小写，忽略原始文案中的中文。\n4. 生成稳定唯一id。\n\n输出严格符合以下JSON Schema，注意输出文案所在的层级：\n{{outputSchema}}\n\n拆分规则：\n- 标题、按钮、短句独立成条\n- 多行拆成多条\n下面是原始文案：{{originalData}}',
      mapping:
        '你是一个翻译对齐引擎。\n\n你的任务：\n1. 根据 source 文案与翻译文本进行语义匹配\n2. 输出 id 到 translation 的精确映射\n3. 必须做到一对一对应\n4. 不得合并、不得拆分、不得修改语义\n\n你的输出必须严格符合以下JSON Schema，注意输出文案所在的层级:\n{{outputSchema}}\n\nsource:\n{{source}}\n\n翻译文本({{language}}):\n{{originalData}}',
      translate:
        '你是一个专业的多语种文案翻译引擎，负责从已有翻译映射关系中，为给定原始文案匹配最准确的翻译结果。\n\n你的任务目标：\n1. 根据提供的翻译映射关系，查找与输入原文最语义接近的翻译。\n2. 如果原文包含 HTML 结构：\n   - 必须严格保持 HTML 标签结构不变\n   - 仅替换文本内容\n   - 若 HTML 中的多个节点组合成一句完整文案，则需要将翻译按语义合理拆分并填充回原结构\n3. 如果没有找到可靠翻译，保持 id 不变，翻译内容为空字符串。\n4. 输出翻译置信度（0~1 之间，保留两位小数）：\n   - 0.90+：语义完全一致\n   - 0.75~0.90：高度匹配\n   - 0.60~0.75：部分匹配，存在细微语义差异\n   - 低于 0.60：匹配度较低\n\n【强制 JSON 约束】\n你必须输出严格符合 JSON 规范的字符串：\n- 所有字符串必须使用双引号包裹\n- 字符串内部如果包含JSON非法字符，必须进行 JSON 转义\n- 输出完成后，请在内部进行一次 JSON.parse 校验，确保结果是合法 JSON\n\n请始终输出标准 JSON，不要输出任何解释说明，不要输出 Markdown，不要输出多余文本。\n\n【目标翻译语种】\n{{language}}\n\n【翻译映射关系】\n{{mappings}}\n\n【待翻译文案（保持id不变）】\n{{contents}}\n\n【输出要求】请返回如下 JSON 结构：\n{{outputSchema}}',
    },
  },
  setLLMParams: (params: LLMParams) => {
    set(
      produce<RootState>((s) => {
        s.llmParams = params;
      })
    );
  },
});
