import { existsSync } from 'node:fs';
import { basename, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Custom, MdastPluginDefinition } from 'satteri';

const SIDES = new Set(['left', 'right', 'above', 'below']);

function slugFrom(url: URL | undefined) {
  return url ? basename(fileURLToPath(url)).replace(/\.md$/, '') : 'project';
}

export const mediaPlugin: MdastPluginDefinition = {
  name: 'project-media',
  leafDirective(node, ctx) {
    if (node.name !== 'media') return;

    const attributes = node.attributes ?? {};
    const src = attributes.src?.trim();
    const alt = attributes.alt?.trim();
    const side = SIDES.has(attributes.side ?? '') ? attributes.side! : 'below';
    const width = attributes.width?.trim();
    const caption = attributes.caption?.trim();

    if (!src) throw new Error(`::media in ${slugFrom(ctx.fileURL)} needs a src`);
    if (!alt) throw new Error(`::media{src="${src}"} in ${slugFrom(ctx.fileURL)} needs an alt`);

    const slug = slugFrom(ctx.fileURL);
    const file = join(process.cwd(), 'public', 'media', slug, src);
    const missing = !existsSync(file);

    const figure: Custom = {
      type: 'mediaFigure',
      data: {
        hName: 'figure',
        hProperties: {
          'data-side': side,
          ...(width ? { style: `--media-width: ${width}` } : {}),
          ...(missing ? { 'data-media-missing': '' } : {}),
        },
      },
      children: missing
        ? [
            {
              type: 'mediaPlaceholder',
              data: { hName: 'div', hProperties: { class: 'media-placeholder' } },
              children: [{ type: 'text', value: `Screenshot pending: ${alt}` }],
            },
          ]
        : [
            {
              type: 'mediaImage',
              data: {
                hName: 'img',
                hProperties: {
                  src: `/media/${slug}/${src}`,
                  alt,
                  loading: 'lazy',
                  decoding: 'async',
                },
              },
              children: [],
            },
          ],
    };

    if (caption) {
      figure.children!.push({
        type: 'mediaCaption',
        data: { hName: 'figcaption' },
        children: [{ type: 'text', value: caption }],
      });
    }

    ctx.replaceNode(node, figure);
  },
};
