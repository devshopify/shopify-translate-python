import { genID } from '@/lib/utils';
import { produce } from 'immer';
import { removeProjectDirectoryHandle } from '../../service/local/projectHandles';
import { getRuleReferenceFiles } from '../../service/local/ruleReferences';
import type { RootState, ShopifyProject, SliceCreator } from '../model';

export type ProjectManagerSlice = Pick<
  RootState,
  | 'projects'
  | 'addProject'
  | 'removeSelectedProject'
  | 'selectProject'
  | 'updateProject'
  | 'setProjectVerified'
  | 'sourceProjectId'
  | 'targetProjectIds'
  | 'sourceTemplatePath'
  | 'setSourceProjectId'
  | 'setTargetProjectIds'
  | 'toggleTargetProjectId'
  | 'setSourceTemplatePath'
>;

const normalizeTargetProjectIds = (
  ids: string[],
  sourceProjectId?: string
) => [...new Set(ids)].filter((id) => id && id !== sourceProjectId);

const syncTargetProjects = (s: RootState) => {
  if (s.targetProjectIds.length !== 1) {
    s.migrationUseTranslatedJSON = false;
  }
};

const createDefaultProject = (): ShopifyProject => ({
  id: genID(),
  name: '',
  path: '',
  selected: true,
  verified: false,
});

export const createProjectManagerSlice: SliceCreator<ProjectManagerSlice> = (
  set,
  get
) => ({
  projects: [],
  sourceProjectId: undefined,
  targetProjectIds: [],
  sourceTemplatePath: undefined,
  addProject: () => {
    set(
      produce<RootState>((s) => {
        s.projects = s.projects.map((project) => ({
          ...project,
          selected: false,
        }));
        s.projects.push(createDefaultProject());
      })
    );
  },
  removeSelectedProject: () => {
    set(
      produce<RootState>((s) => {
        const selectedIndex = s.projects.findIndex((project) => project.selected);
        if (selectedIndex === -1) return;

        const removedProjectId = s.projects[selectedIndex].id;
        s.projects.splice(selectedIndex, 1);

        if (s.sourceProjectId === removedProjectId) {
          s.sourceProjectId = undefined;
          s.sourceTemplatePath = undefined;
        }
        s.targetProjectIds = s.targetProjectIds.filter(
          (id) => id !== removedProjectId
        );
        syncTargetProjects(s);
        delete s.migrationSelectedFilePathsByProjectId[removedProjectId];
        void removeProjectDirectoryHandle(removedProjectId);

        if (s.projects.length) {
          const nextIndex = Math.min(selectedIndex, s.projects.length - 1);
          s.projects[nextIndex].selected = true;
        }
      })
    );
  },
  selectProject: (id) => {
    set(
      produce<RootState>((s) => {
        s.projects = s.projects.map((project) => ({
          ...project,
          selected: project.id === id,
        }));
      })
    );
  },
  updateProject: (id, key, value) => {
    set(
      produce<RootState>((s) => {
        const project = s.projects.find((item) => item.id === id);
        if (!project) return;
        project[key] = value;
        if (key === 'path') {
          project.verified = false;
          project.verifiedDirectoryName = undefined;
          void removeProjectDirectoryHandle(id);
          if (s.sourceProjectId === id) {
            s.sourceProjectId = undefined;
            s.sourceTemplatePath = undefined;
          }
          s.targetProjectIds = s.targetProjectIds.filter(
            (projectId) => projectId !== id
          );
          syncTargetProjects(s);
        }
      })
    );
  },
  setProjectVerified: (id, data) => {
    set(
      produce<RootState>((s) => {
        const project = s.projects.find((item) => item.id === id);
        if (!project) return;
        project.verified = data.verified;
        project.verifiedDirectoryName = data.verifiedDirectoryName;
        if (!data.verified) {
          if (s.sourceProjectId === id) {
            s.sourceProjectId = undefined;
            s.sourceTemplatePath = undefined;
          }
          s.targetProjectIds = s.targetProjectIds.filter(
            (projectId) => projectId !== id
          );
          syncTargetProjects(s);
        }
      })
    );
  },
  setSourceProjectId: (id) => {
    set(
      produce<RootState>((s) => {
        if (!id) {
          s.sourceProjectId = undefined;
          s.sourceTemplatePath = undefined;
          return;
        }
        const project = s.projects.find((item) => item.id === id);
        if (!project?.verified) return;
        s.sourceProjectId = id;
        s.sourceTemplatePath = undefined;
        s.targetProjectIds = normalizeTargetProjectIds(s.targetProjectIds, id);
        syncTargetProjects(s);
      })
    );
  },
  setTargetProjectIds: (ids) => {
    set(
      produce<RootState>((s) => {
        const verifiedIds = new Set(
          s.projects
            .filter((project) => project.verified)
            .map((project) => project.id)
        );
        s.targetProjectIds = normalizeTargetProjectIds(
          ids.filter((id) => verifiedIds.has(id)),
          s.sourceProjectId
        );
        syncTargetProjects(s);
      })
    );
  },
  toggleTargetProjectId: (id) => {
    set(
      produce<RootState>((s) => {
        const project = s.projects.find((item) => item.id === id);
        if (!project?.verified) return;
        if (s.sourceProjectId === id) return;

        s.targetProjectIds = s.targetProjectIds.includes(id)
          ? s.targetProjectIds.filter((projectId) => projectId !== id)
          : [...s.targetProjectIds, id];
        syncTargetProjects(s);
      })
    );
  },
  setSourceTemplatePath: (path) => {
    const sourceProjectId = get().sourceProjectId;

    set(
      produce<RootState>((s) => {
        s.sourceTemplatePath = path;
        if (sourceProjectId) {
          s.migrationSelectedFilePathsByProjectId[sourceProjectId] = [];
        }
      })
    );

    if (!sourceProjectId || !path) {
      return;
    }

    void (async () => {
      const ruleReferenceFiles = await getRuleReferenceFiles(
        sourceProjectId,
        path,
        get().migrationReferenceRules
      );
      const defaultFilePaths = [...new Set([path, ...ruleReferenceFiles])];

      set(
        produce<RootState>((s) => {
          if (
            s.sourceProjectId !== sourceProjectId ||
            s.sourceTemplatePath !== path
          ) {
            return;
          }
          s.migrationSelectedFilePathsByProjectId[sourceProjectId] =
            defaultFilePaths;
        })
      );
    })();
  },
});
