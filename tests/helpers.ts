import { readFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createSatteriMarkdownProcessor } from '@astrojs/markdown-satteri';
import { projectMarkdownFeatures, projectMarkdownPlugins } from '../src/lib/markdown/index.ts';

const DOCS = new URL('../src/content/projects/', import.meta.url);

export function doc(name: string) {
  return readFileSync(new URL(`${name}.md`, DOCS), 'utf8');
}

export async function render(name: string) {
  const processor = await createSatteriMarkdownProcessor({
    features: projectMarkdownFeatures,
    mdastPlugins: projectMarkdownPlugins,
    syntaxHighlight: false,
  });
  const { code } = await processor.render(doc(name), {
    fileURL: pathToFileURL(fileURLToPath(new URL(`${name}.md`, DOCS))),
  });
  return code;
}

export function count(html: string, needle: string) {
  return html.split(needle).length - 1;
}
