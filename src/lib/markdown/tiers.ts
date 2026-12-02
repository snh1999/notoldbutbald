import type { MdastNode, MdastPluginDefinition, MdastTarget, MdastVisitorContext } from 'satteri';
import { withProps } from './props';

type Tier = 'core' | 'extra';
type Parent = Extract<MdastNode, { children: unknown[] }>;

const PREFIX = /^\[(core|extra)\]\s*/;

function firstText(node: Readonly<Parent>) {
  const child = node.children[0];
  return child && child.type === 'text' ? child : undefined;
}

function stripPrefix(node: Readonly<Parent>, ctx: MdastVisitorContext): Tier | undefined {
  const text = firstText(node);
  const tier = text?.value.match(PREFIX)?.[1] as Tier | undefined;
  if (!text || !tier) return undefined;
  ctx.setField(text, 'value', text.value.replace(PREFIX, ''));
  return tier;
}

function mark(node: Readonly<MdastTarget>, tier: Tier, ctx: MdastVisitorContext) {
  ctx.setProperty(node, 'data', withProps(node, { 'data-tier': tier }));
}

/** `[core]` / `[extra]` tags a block. The tag never reaches the visible text. */
export const tiersPlugin: MdastPluginDefinition = {
  name: 'project-tiers',
  paragraph(node, ctx) {
    const alone = ctx.textContent(node).trim();
    if (alone === '[core]' || alone === '[extra]') {
      const tier = alone.slice(1, -1) as Tier;
      const parent = ctx.parent(node);
      const index = ctx.indexOf(node);
      const next = parent && index !== undefined ? parent.children[index + 1] : undefined;
      if (next) mark(next, tier, ctx);
      ctx.removeNode(node);
      return;
    }

    const tier = stripPrefix(node, ctx);
    if (!tier) return;
    // A bullet's block is the list item, not its inner paragraph.
    const parent = ctx.parent(node);
    mark(parent?.type === 'listItem' ? parent : node, tier, ctx);
  },
  heading(node, ctx) {
    const tier = stripPrefix(node, ctx);
    if (tier) mark(node, tier, ctx);
  },
  strong(node, ctx) {
    // `**[core] Context:**` inside a decision field.
    const tier = stripPrefix(node, ctx);
    if (tier) mark(node, tier, ctx);
  },
};
