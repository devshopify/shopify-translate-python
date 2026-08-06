import { produce } from 'immer';
import type { RootState, SliceCreator } from '../model';

export const DEFAULT_MIGRATION_REFERENCE_RULES = [
  'assets/[sectionType:common-settings][page_css].css',
  'assets/[sectionType:assets-import][blockType:css][css]',
  'assets/[sectionType:assets-import][blockType:js][js]',
];

export type MigrationSlice = Pick<
  RootState,
  | 'migrationSelectedFilePathsByProjectId'
  | 'setMigrationSelectedFilePaths'
  | 'toggleMigrationSelectedFilePath'
  | 'templateReferenceViewMode'
  | 'toggleTemplateReferenceViewMode'
  | 'migrationReferenceRules'
  | 'setMigrationReferenceRules'
  | 'migrationUseTranslatedJSON'
  | 'setMigrationUseTranslatedJSON'
>;

export const createMigrationSlice: SliceCreator<MigrationSlice> = (set) => ({
  migrationSelectedFilePathsByProjectId: {},
  templateReferenceViewMode: 'path',
  migrationReferenceRules: DEFAULT_MIGRATION_REFERENCE_RULES,
  migrationUseTranslatedJSON: false,
  setMigrationSelectedFilePaths: (projectId, paths) => {
    set(
      produce<RootState>((s) => {
        s.migrationSelectedFilePathsByProjectId[projectId] = [...new Set(paths)];
      })
    );
  },
  toggleMigrationSelectedFilePath: (projectId, path) => {
    set(
      produce<RootState>((s) => {
        const current = s.migrationSelectedFilePathsByProjectId[projectId] || [];
        const exists = current.includes(path);
        s.migrationSelectedFilePathsByProjectId[projectId] = exists
          ? current.filter((item) => item !== path)
          : [...current, path];
      })
    );
  },
  toggleTemplateReferenceViewMode: () => {
    set(
      produce<RootState>((s) => {
        s.templateReferenceViewMode =
          s.templateReferenceViewMode === 'path' ? 'reference' : 'path';
      })
    );
  },
  setMigrationReferenceRules: (rules) => {
    set(
      produce<RootState>((s) => {
        s.migrationReferenceRules = rules;
      })
    );
  },
  setMigrationUseTranslatedJSON: (value) => {
    set(
      produce<RootState>((s) => {
        s.migrationUseTranslatedJSON = value;
      })
    );
  },
});
