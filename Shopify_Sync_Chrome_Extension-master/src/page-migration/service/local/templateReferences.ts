import { parse } from 'jsonc-parser';
import { readProjectTextFile } from './projectHandles';

const SECTION_FILE_EXTENSION = '.liquid';
const SNIPPET_FILE_EXTENSION = '.liquid';
const SNIPPET_RENDER_REGEX =
  /{%\s*(?:render|include)\s+['"]([^'"]+)['"][^%]*%}/g;
const ASSET_REGEX = /['"]([^'"]+\.(?:css|js))['"]\s*\|\s*asset_url/g;

const toSnippetPath = (snippetName: string) =>
  snippetName.endsWith(SNIPPET_FILE_EXTENSION)
    ? `snippets/${snippetName}`
    : `snippets/${snippetName}${SNIPPET_FILE_EXTENSION}`;

const toSectionPath = (sectionType: string) =>
  sectionType.endsWith(SECTION_FILE_EXTENSION)
    ? `sections/${sectionType}`
    : `sections/${sectionType}${SECTION_FILE_EXTENSION}`;

const toAssetPath = (assetName: string) => `assets/${assetName}`;

export interface TemplateReferenceNode {
  filePath: string;
  children: TemplateReferenceNode[];
}

export interface TemplateReferenceResult {
  filePaths: string[];
  tree: TemplateReferenceNode[];
}

const fileExists = async (projectId: string, filePath: string) => {
  const fileText = await readProjectTextFile(projectId, filePath);
  return typeof fileText === 'string';
};

const getSectionPathsFromTemplate = (templateText: string) => {
  try {
    const parsed = parse(templateText) as {
      sections?: Record<string, { type?: string }>;
    };

    return Object.values(parsed.sections || {})
      .map((section) => section.type?.trim())
      .filter((value): value is string => Boolean(value))
      .map(toSectionPath);
  } catch {
    return [];
  }
};

const getUniqueMatches = (text: string, regex: RegExp, formatter: (value: string) => string) => {
  const results = new Set<string>();
  for (const match of text.matchAll(regex)) {
    const value = match[1]?.trim();
    if (!value) {
      continue;
    }
    results.add(formatter(value));
  }
  return Array.from(results);
};

const scanLiquidReferences = async (
  projectId: string,
  filePath: string,
  ancestry: Set<string>
): Promise<TemplateReferenceNode | undefined> => {
  if (ancestry.has(filePath)) {
    return {
      filePath,
      children: [],
    };
  }

  const fileText = await readProjectTextFile(projectId, filePath);
  if (!fileText) {
    return undefined;
  }

  const nextAncestry = new Set(ancestry);
  nextAncestry.add(filePath);

  const snippetPaths = getUniqueMatches(
    fileText,
    SNIPPET_RENDER_REGEX,
    toSnippetPath
  );
  const assetPaths = getUniqueMatches(fileText, ASSET_REGEX, toAssetPath);
  const children: TemplateReferenceNode[] = [];

  for (const snippetPath of snippetPaths) {
    if (!(await fileExists(projectId, snippetPath))) {
      continue;
    }
    const childNode = await scanLiquidReferences(
      projectId,
      snippetPath,
      nextAncestry
    );
    if (childNode) {
      children.push(childNode);
    }
  }

  for (const assetPath of assetPaths) {
    if (await fileExists(projectId, assetPath)) {
      children.push({
        filePath: assetPath,
        children: [],
      });
    }
  }

  return {
    filePath,
    children,
  };
};

const collectReferencePaths = (
  nodes: TemplateReferenceNode[],
  collectedPaths = new Set<string>()
) => {
  for (const node of nodes) {
    collectedPaths.add(node.filePath);
    collectReferencePaths(node.children, collectedPaths);
  }

  return collectedPaths;
};

export const getTemplateReferenceTree = async (
  projectId?: string,
  templatePath?: string
): Promise<TemplateReferenceResult> => {
  if (!projectId || !templatePath) {
    return {
      filePaths: [],
      tree: [],
    };
  }

  const templateText = await readProjectTextFile(projectId, templatePath);
  if (!templateText) {
    return {
      filePaths: [],
      tree: [],
    };
  }

  const sectionPaths = Array.from(new Set(getSectionPathsFromTemplate(templateText)));
  const rootChildren: TemplateReferenceNode[] = [];

  for (const sectionPath of sectionPaths) {
    if (!(await fileExists(projectId, sectionPath))) {
      continue;
    }
    const sectionNode = await scanLiquidReferences(
      projectId,
      sectionPath,
      new Set<string>()
    );
    if (sectionNode) {
      rootChildren.push(sectionNode);
    }
  }

  const tree: TemplateReferenceNode[] = [
    {
      filePath: templatePath,
      children: rootChildren,
    },
  ];

  return {
    filePaths: Array.from(collectReferencePaths(tree)).sort((a, b) =>
      a.localeCompare(b)
    ),
    tree,
  };
};
