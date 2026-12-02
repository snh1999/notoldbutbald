import type { MdastPluginDefinition } from 'satteri';

/** HTML comments are authoring notes, not content. */
export const commentsPlugin: MdastPluginDefinition = {
  name: 'project-comments',
  html(node, ctx) {
    if (node.value.trim().startsWith('<!--')) ctx.removeNode(node);
  },
};
