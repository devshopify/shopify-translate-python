import type { ShopifyTemplate } from '../store/model';

export type AllSettings = Array<{
  path: string;
  sectionId: string;
  sectionType: string;
  blockId?: string;
  blockType?: string;
  settingKey: string;
}>;

const useParseTemplate = (template?: ShopifyTemplate): AllSettings => {
  if (!template || !template.order || !template.sections) return [];
  const r: AllSettings = [];
  template.order.forEach((sectionId) => {
    const section = template.sections[sectionId];
    const sectionType = section.type;
    const { settings: sectionSettings, blocks, block_order } = section || {};
    if (typeof sectionSettings === 'object') {
      Object.keys(sectionSettings).forEach((settingKey) => {
        r.push({
          path: `sections.${sectionId}.settings.${settingKey}`,
          sectionId: sectionId,
          sectionType: sectionType,
          settingKey: settingKey,
        });
      });
    }
    if (typeof blocks === 'object' && Array.isArray(block_order)) {
      block_order.forEach((blockId) => {
        const block = blocks[blockId];
        const blockType = block.type;
        const { settings: blockSettings } = block || {};
        if (typeof blockSettings === 'object') {
          Object.keys(blockSettings).forEach((settingKey) => {
            r.push({
              path: `sections.${sectionId}.blocks.${blockId}.settings.${settingKey}`,
              sectionId: sectionId,
              sectionType: sectionType,
              blockId: blockId,
              settingKey: settingKey,
              blockType,
            });
          });
        }
      });
    }
  });
  return r;
};

export default useParseTemplate;
