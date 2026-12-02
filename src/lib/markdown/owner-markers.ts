import type { Custom, MdastPluginDefinition } from 'satteri';

const MARKER = /\[OWNER:\s*([^\]]*)\]/g;

/** `[OWNER: ...]` becomes a visible marker. The build reports how many remain. */
export const ownerMarkersPlugin: MdastPluginDefinition = {
  name: 'project-owner-markers',
  text(node, ctx) {
    if (!node.value.includes('[OWNER:')) return;

    const parts: (Custom | { type: 'text'; value: string })[] = [];
    let last = 0;

    for (const match of node.value.matchAll(MARKER)) {
      const index = match.index ?? 0;
      if (index > last) parts.push({ type: 'text', value: node.value.slice(last, index) });
      parts.push({
        type: 'ownerTodo',
        data: { hName: 'mark', hProperties: { 'data-owner-todo': '' } },
        children: [{ type: 'text', value: match[1].trim() }],
      });
      last = index + match[0].length;
    }
    if (last < node.value.length) parts.push({ type: 'text', value: node.value.slice(last) });

    ctx.replaceNode(node, parts);
  },
};
