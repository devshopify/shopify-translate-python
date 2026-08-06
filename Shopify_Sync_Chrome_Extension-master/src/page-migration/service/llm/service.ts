import { t } from '@/lib/utils';
import type {
  LLMParams,
  MappingOutputSchema,
  StructureOutputSchema,
  TranslateOutputSchema,
} from '@/page-migration/store/model';
import get from 'lodash/get';

interface LLMRequestParams {
  url: string;
  method?: string;
  headers?: Record<string, string>;
  body?: any;
  responsePath?: string; // 支持深层嵌套，如 'data.result.status'
}

interface LLMResponse<T = any> {
  status: boolean;
  result: T | null;
  errorMsg?: string;
}

const fetchLLM = async <T = any>(
  params: LLMRequestParams
): Promise<LLMResponse<T>> => {
  if (!params.url) {
    return {
      status: false,
      result: null,
      errorMsg: 'URL 不能为空',
    };
  }

  try {
    const response = await fetch(params.url, {
      method: params.method || 'POST',
      headers: params.headers || { 'Content-Type': 'application/json' },
      body: params.body ? JSON.stringify(params.body) : undefined,
    });

    if (!response.ok) {
      return {
        status: false,
        result: null,
        errorMsg: `HTTP 状态异常: ${response.status}`,
      };
    }

    const data = await response.json();
    const result = params.responsePath ? get(data, params.responsePath) : data;

    return { status: true, result };
  } catch (error) {
    return {
      status: false,
      result: null,
      errorMsg: error instanceof Error ? error.message : '网络请求异常',
    };
  }
};

function parseHeader(headers?: string): Record<string, string> | undefined {
  if (!headers) return undefined;

  try {
    const parsed = JSON.parse(headers);

    if (
      typeof parsed !== 'object' ||
      parsed === null ||
      Array.isArray(parsed)
    ) {
      throw new Error('headers 解析结果不是对象');
    }

    return parsed;
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'headers JSON 解析失败';
    console.error('Header 解析失败:', headers);
    t('error', `Headers 解析失败：${msg}`);
    throw err;
  }
}

function parseBody(
  body?: string,
  parseKey?: string,
  parsedValue?: Record<string, string>,
  replacement?: Record<string, string>
): Record<string, any> | undefined {
  if (!body) return undefined;

  let finalStr = body;

  try {
    if (parseKey && parsedValue?.[parseKey]) {
      let prompt = parsedValue[parseKey];

      if (replacement) {
        Object.entries(replacement).forEach(([k, v]) => {
          prompt = prompt.replaceAll(`{{${k}}}`, v);
        });
      }

      const escapedPrompt = JSON.stringify(prompt).slice(1, -1);

      finalStr = finalStr.replaceAll('{{prompt}}', escapedPrompt);
    }

    return JSON.parse(finalStr);
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Body 解析失败';
    console.error('Body 解析失败:', finalStr);
    t('error', `Body 解析失败：${msg}`);
    throw err;
  }
}

const statusOutputSchema = `{"status": boolean}`;

const fetchLLMStatus = async (llmParams?: LLMParams): Promise<boolean> => {
  let headers;
  let body;

  try {
    headers = parseHeader(llmParams?.headers);
  } catch (err) {
    console.error('解析 headers 失败:', err);
    t('error', `Headers 解析失败：${err instanceof Error ? err.message : err}`);
    return false; 
  }

  try {
    body = parseBody(
      llmParams?.body,
      'test',
      llmParams?.prompts,
      { outputSchema: statusOutputSchema }
    );
  } catch (err) {
    console.error('解析 body 失败:', err);
    t('error', `Body 解析失败：${err instanceof Error ? err.message : err}`);
    return false; 
  }

  const result = await fetchLLM({
    url: llmParams?.url || '',
    method: llmParams?.method,
    headers,
    body,
    responsePath: llmParams?.responsePath,
  });

  if (!result.status) {
    console.error('LLM 请求失败:', result.errorMsg);
    t('error', `连接失败：${result.errorMsg || '请检查参数配置或网络'}`);
    return false;
  }

  try {
    let parsed;
    if (typeof result.result === 'string') {
      parsed = JSON.parse(result.result);
    } else if (typeof result.result === 'object') {
      parsed = result.result;
    }

    if (!parsed || parsed.status !== true) {
      throw new Error('结构校验失败');
    }

    t('success', 'LLM 连接成功');
    return true;
  } catch (err) {
    console.error('LLM 状态检测返回', result.result);
    t('error', 'LLM 状态检测失败，请检查 Prompt 或接口返回格式');
    return false;
  }
};

const structureOutputSchema = `{"items":Array<{"source":string}>}`;

const fetchMappingStructure = async (
  data: string[][],
  _llmParams?: LLMParams
): Promise<StructureOutputSchema | null> => {
  try {
    const response = await fetch("http://127.0.0.1:8000/structure", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      t("error", "Python 服务连接失败");
      return null;
    }

    const parsed = (await response.json()) as StructureOutputSchema;

    if (
      !parsed ||
      !parsed.items ||
      !Array.isArray(parsed.items) ||
      !parsed.items.every(
        (item) =>
          typeof item.source === "string" &&
          typeof item.cellIndex === "number"
      )
    ) {
      t("error", "Python 返回数据格式错误");
      return null;
    }

    t("success", "结构解析成功");

    return parsed;
  } catch (err) {
    console.error(err);
    t("error", "无法连接 Python 服务");
    return null;
  }
};

const mappingOutputSchema = `{"items":Array<{"id":string,"translation":string}>}`;

const fetchMapping = async (
  language: string,
  source: Array<{ id: string; source: string; cellIndex: number }>,
  data: string[][],
  _llmParams?: LLMParams
): Promise<MappingOutputSchema | null> => {
  try {
    const response = await fetch("http://127.0.0.1:8000/mapping", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        language,
        source,
        data,
      }),
    });

    if (!response.ok) {
      t("error", "Python 服务连接失败");
      return null;
    }

    const parsed = await response.json();

    if (
      !parsed ||
      !parsed.items ||
      !Array.isArray(parsed.items)
    ) {
      t("error", "Python 返回数据格式错误");
      return null;
    }

    t("success", "映射解析成功");

    return parsed;
  } catch (err) {
    console.error(err);
    t("error", "无法连接 Python 服务");
    return null;
  }
};

const translateOutputSchema = `{"results": Array<{"id": string,"translation": string,"mappingIds": string[],"confidence": number}>}`;

const fetchTranslate = async (
  language: string,
  contents: { id: string; text: string }[],
  mappings: { mappingId: string; source: string; translation: string }[],
  llmParams: LLMParams
): Promise<TranslateOutputSchema | null> => {
  const result = await fetchLLM({
    url: llmParams?.url || '',
    method: llmParams?.method,
    headers: parseHeader(llmParams?.headers),
    body: parseBody(llmParams?.body, 'translate', llmParams?.prompts, {
      language,
      outputSchema: translateOutputSchema,
      contents: JSON.stringify(contents),
      mappings: JSON.stringify(mappings),
    }),
    responsePath: llmParams?.responsePath,
  });

  if (!result.status) {
    console.error('映射请求失败:', result.errorMsg);
    t('error', `LLM 接口调用失败：${result.errorMsg || '网络异常'}`);
    return null;
  }

  try {
    let parsed;
    if (typeof result.result === 'string') {
      parsed = JSON.parse(result.result);
    } else if (typeof result.result === 'object') {
      parsed = result.result;
    }

    if (
      !parsed ||
      !parsed.results ||
      !Array.isArray(parsed.results) ||
      !parsed.results.every(
        (item: any) => typeof item.translation === 'string'
      ) ||
      !parsed.results.every((item: any) => typeof item.id === 'string') ||
      !parsed.results.every((item: any) => typeof item.confidence === 'number')
    ) {
      throw new Error('翻译校验失败');
    }

    t('success', '翻译成功');
    return parsed;
  } catch (err) {
    console.error('LLM 翻译解析失败:', result.result);
    t('error', 'LLM 返回内容解析失败，请检查 Prompt 或接口返回格式');
    return null;
  }
};

export {
  fetchLLMStatus,
  fetchMapping,
  fetchMappingStructure,
  fetchTranslate,
  translateOutputSchema,
  mappingOutputSchema,
  structureOutputSchema,
  statusOutputSchema,
};
