import { parse } from 'jsonc-parser';
import { readProjectTextFile } from './projectHandles';

interface ParsedReferenceRule {
  targetDir: 'assets' | 'sections' | 'snippets' | 'templates';
  sectionType: string;
  blockType?: string;
  key: string;
  suffix?: string;
}

interface ParsedTemplate {
  sections?: Record<
    string,
    {
      type?: string;
      settings?: Record<string, unknown>;
      blocks?: Record<
        string,
        {
          type?: string;
          settings?: Record<string, unknown>;
        }
      >;
    }
  >;
}

const RULE_PART_REGEX = /\[([^\]]+)\]/g;
const TARGET_DIRS = new Set(['assets', 'sections', 'snippets', 'templates']);

const parseReferenceRule = (rule: string): ParsedReferenceRule | undefined => {
  const trimmedRule = rule.trim();
  if (!trimmedRule) {
    return undefined;
  }

  const firstBracketIndex = trimmedRule.indexOf('[');
  const prefix =
    firstBracketIndex > 0 ? trimmedRule.slice(0, firstBracketIndex).trim() : '';
  const normalizedPrefix = prefix.endsWith('/') ? prefix.slice(0, -1) : prefix;

  const parts = Array.from(trimmedRule.matchAll(RULE_PART_REGEX)).map(
    (match) => match[1]?.trim() || ''
  );
  if (!parts.length) {
    return undefined;
  }

  let sectionType = '';
  let blockType: string | undefined;
  let key = '';
  let targetDir: ParsedReferenceRule['targetDir'] =
    TARGET_DIRS.has(normalizedPrefix)
      ? (normalizedPrefix as ParsedReferenceRule['targetDir'])
      : 'assets';

  for (const part of parts) {
    if (TARGET_DIRS.has(part) && !key && !prefix) {
      targetDir = part as ParsedReferenceRule['targetDir'];
      continue;
    }
    if (part.startsWith('sectionType:')) {
      sectionType = part.slice('sectionType:'.length).trim();
      continue;
    }
    if (part.startsWith('blockType:')) {
      blockType = part.slice('blockType:'.length).trim();
      continue;
    }
    key = part;
  }

  if (!sectionType || !key) {
    return undefined;
  }

  const consumed = parts.map((part) => `[${part}]`).join('');
  const suffix = trimmedRule.slice(prefix.length + consumed.length).trim();

  return {
    targetDir,
    sectionType,
    blockType,
    key,
    suffix: suffix ? suffix.replace(/^\./, '') : undefined,
  };
};

const fileExists = async (projectId: string, filePath: string) => {
  const fileText = await readProjectTextFile(projectId, filePath);
  return typeof fileText === 'string';
};

const toTargetPath = (
  targetDir: ParsedReferenceRule['targetDir'],
  value: string,
  suffix?: string
) => {
  const normalizedValue = value.trim();
  if (!normalizedValue) {
    return '';
  }

  if (!suffix) {
    return normalizedValue.startsWith(`${targetDir}/`)
      ? normalizedValue
      : `${targetDir}/${normalizedValue}`;
  }

  const normalizedSuffix = suffix.replace(/^\./, '');
  const withSuffix = normalizedValue.endsWith(`.${normalizedSuffix}`)
    ? normalizedValue
    : `${normalizedValue}.${normalizedSuffix}`;

  return withSuffix.startsWith(`${targetDir}/`)
    ? withSuffix
    : `${targetDir}/${withSuffix}`;
};

const getRuleMatchedAssetPaths = (
  template: ParsedTemplate,
  rule: ParsedReferenceRule
) => {
  const matchedPaths = new Set<string>();

  for (const section of Object.values(template.sections || {})) {
    if (section.type !== rule.sectionType) {
      continue;
    }

    if (!rule.blockType) {
      const rawValue = section.settings?.[rule.key];
      if (typeof rawValue === 'string' && rawValue.trim()) {
        matchedPaths.add(toTargetPath(rule.targetDir, rawValue, rule.suffix));
      }
      continue;
    }

    for (const block of Object.values(section.blocks || {})) {
      if (block.type !== rule.blockType) {
        continue;
      }

      const rawValue = block.settings?.[rule.key];
      if (typeof rawValue === 'string' && rawValue.trim()) {
        matchedPaths.add(toTargetPath(rule.targetDir, rawValue, rule.suffix));
      }
    }
  }

  return Array.from(matchedPaths).filter(Boolean);
};

export const getRuleReferenceFiles = async (
  projectId?: string,
  templatePath?: string,
  rules: string[] = []
) => {
  if (!projectId || !templatePath || !rules.length) {
    return [];
  }

  const templateText = await readProjectTextFile(projectId, templatePath);
  if (!templateText) {
    return [];
  }

  let template: ParsedTemplate;
  try {
    template = parse(templateText) as ParsedTemplate;
  } catch {
    return [];
  }

  const parsedRules = rules
    .map(parseReferenceRule)
    .filter((rule): rule is ParsedReferenceRule => Boolean(rule));

  const foundFiles = new Set<string>();

  for (const rule of parsedRules) {
    const candidatePaths = getRuleMatchedAssetPaths(template, rule);
    for (const candidatePath of candidatePaths) {
      if (await fileExists(projectId, candidatePath)) {
        foundFiles.add(candidatePath);
      }
    }
  }

  return Array.from(foundFiles).sort((a, b) => a.localeCompare(b));
};
