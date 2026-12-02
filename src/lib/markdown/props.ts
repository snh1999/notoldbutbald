import type { MdastTarget } from 'satteri';

/** Merge HTML properties into a node's `data.hProperties` bag. */
export function withProps(node: Readonly<MdastTarget>, props: Record<string, string>) {
  const data = (node.data ?? {}) as Record<string, unknown>;
  const hProperties = (data.hProperties ?? {}) as Record<string, string>;
  return { ...data, hProperties: { ...hProperties, ...props } };
}

export function propOf(node: Readonly<MdastTarget>, name: string): string | undefined {
  const data = (node.data ?? {}) as Record<string, unknown>;
  const hProperties = (data.hProperties ?? {}) as Record<string, string>;
  return hProperties[name];
}
