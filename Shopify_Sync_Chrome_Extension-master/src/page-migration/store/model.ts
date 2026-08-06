import type { StateCreator } from 'zustand';

export const TabValue = {
  mapping: 'mapping',
  migration: 'migration',
  translate: 'translate',
} as const;

export interface ShopifyTemplate {
  sections: {
    [sectionId: string]: {
      type: string;
      name: string;
      settings: {
        [settingsKey: string]: string | number | boolean;
      };
      blocks: {
        [blocksId: string]: {
          type: string;
          settings: {
            [settingsKey: string]: string | number | boolean;
          };
        };
      };
      block_order: Array<string>;
    };
  };
  order: Array<string>;
}

export interface OriginalTranslationMapping {
  id: string;
  text: string;
  checked: boolean;
}

export interface TranslationMapping extends OriginalTranslationMapping {
  originTranslationId: string;
  language: string;
}

export interface LLMParams {
  url?: string;
  method?: string;
  headers?: string;
  body?: string;
  responsePath?: string;
  prompts: {
    test: string;
    structure: string;
    mapping: string;
    translate: string;
  };
  status?: boolean;
}

export interface StatusOutputSchema {
  status: boolean;
}

export interface StructureOutputSchema {
  items: Array<{
    source: string;
    cellIndex: number;
  }>;
}

export interface MappingOutputSchema {
  items: Array<{
    id: string;
    translation: string;
  }>;
}

export interface TranslateOutputSchema {
  results: Array<{
    id: string;
    mappingIds?: string[];
    translation: string;
    confidence: number;
  }>;
}

export interface Languages {
  name: string;
  selected: boolean;
}

export interface TranslationUnit {
  id: string;
  source: string;
  checked: boolean;
  cellIndex: number; // 该条 source 来自原始 Excel 的第几行（单元格），用于映射时按行对齐

  translations: {
    [languagesId: string]: {
      text: string;
      checked: boolean;
    };
  };
}

export interface ShopifyProject {
  id: string;
  name: string;
  path: string;
  selected: boolean;
  verified: boolean;
  verifiedDirectoryName?: string;
}

export type TemplateReferenceViewMode = 'path' | 'reference';

export type RootState = {
  //公共相关
  tabValue: keyof typeof TabValue;
  setTabValue: (v: string) => void;
  clipboard?: string;
  handleClipboardChange: (value: string) => void;

  //项目管理
  projects: ShopifyProject[];
  addProject: () => void;
  removeSelectedProject: () => void;
  selectProject: (id: string) => void;
  updateProject: (id: string, key: 'name' | 'path', value: string) => void;
  setProjectVerified: (
    id: string,
    data: { verified: boolean; verifiedDirectoryName?: string }
  ) => void;
  sourceProjectId?: string;
  targetProjectIds: string[];
  sourceTemplatePath?: string;
  setSourceProjectId: (id?: string) => void;
  setTargetProjectIds: (ids: string[]) => void;
  toggleTargetProjectId: (id: string) => void;
  setSourceTemplatePath: (path?: string) => void;

  //迁移文件树
  migrationSelectedFilePathsByProjectId: Record<string, string[]>;
  setMigrationSelectedFilePaths: (projectId: string, paths: string[]) => void;
  toggleMigrationSelectedFilePath: (projectId: string, path: string) => void;
  templateReferenceViewMode: TemplateReferenceViewMode;
  toggleTemplateReferenceViewMode: () => void;
  migrationReferenceRules: string[];
  setMigrationReferenceRules: (rules: string[]) => void;
  migrationUseTranslatedJSON: boolean;
  setMigrationUseTranslatedJSON: (value: boolean) => void;

  //LLM相关
  llmParams: LLMParams;
  setLLMParams: (params: LLMParams) => void;

  //翻译相关
  uniqueId?: string;
  originJSON?: ShopifyTemplate;
  setOriginJSON: (value: string) => void;
  translatedJSON?: ShopifyTemplate;
  setTranslate: (path: string, value: string) => void;
  resetTranslate: () => void;
  pathProperties: {
    [path: string]: {
      hidden?: boolean;
      filtered?: boolean;
      isEditing?: boolean;
      checked?: boolean;
      confidence?: number;
      mappingIds?: string[];
    };
  };
  setPathFiltered: (filtered: Record<string, boolean>) => void;
  togglePathEditing: (path: string) => void;
  togglePathChecked: (path: string) => void;
  setPathMappingData: (
    path: string,
    data?: { confidence: number; mappingIds?: string[] }
  ) => void;
  removeAllTranslation: () => void;
  jsonSearchValue: string;
  toggleShowHiddenPaths: () => void;
  setJsonSearchValue: (value: string) => void;
  showHiddenPaths: boolean;
  togglePathHidden: (path: string, value?: boolean) => void;
  filterdKeys: string[];
  setFilterdKeys: (keys: string[]) => void;
  translationCheckMapping: string[] | boolean;
  setTranslationCheckMapping: (mappingIds: string[] | boolean) => void;

  //映射相关
  languages?: Languages[];
  setSelectedLanguage: (language: string) => void;
  removeSelectedLanguage: () => void;
  mappingTranslations?: TranslationUnit[];
  setStructure: (structure: StructureOutputSchema) => void;
  addStructure: (afterId?: string) => void;
  removeStructure: (id: string) => void;
  setMapping: (language: string, mappings?: MappingOutputSchema) => void;
  setOriginalMappingText: (id: string, text: string) => void;
  setMappingTranslationText: (
    id: string,
    language: string,
    text: string
  ) => void;
  toggleMappingChecked: (id: string, language: string) => void;
  toggleStructureItemChecked: (id: string) => void;
  removeAllMapping: () => void;
  mappingSearchValue?: string;
  setMappingSearchValue: (value: string) => void;
  translateModes: 'serial' | 'batch';
  setTranslateModes: (mode: 'serial' | 'batch') => void;
};

export type SliceCreator<SliceType> = StateCreator<
  RootState,
  [],
  [],
  SliceType
>;
