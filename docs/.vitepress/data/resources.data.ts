import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineLoader } from 'vitepress';
import { CATEGORIES, LANGUAGES, scanContent } from '../../../scripts/content.mjs';
import { classifyTool, domains, formats } from '../../../scripts/tool-catalog.mjs';

const docsDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

export default defineLoader({
  watch: [
    '../../{solutions,demos,migration,tools}/**/*.md',
    '../../{solutions,demos,migration,tools}/**/files/**',
    '../../{solutions,demos,migration,tools}/**/images/**',
  ],
  load() {
    const { resources } = scanContent(docsDir);
    const catalog = resources.map(resource => resource.category === 'tool'
      ? { ...resource, ...classifyTool(resource) }
      : resource);
    return { resources: catalog, categories: CATEGORIES, languages: LANGUAGES, domains, formats };
  },
});

declare const data: {
  resources: any[];
  categories: typeof CATEGORIES;
  languages: string[];
  domains: typeof domains;
  formats: typeof formats;
};
export { data };
