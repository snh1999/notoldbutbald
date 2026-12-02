/**
 * About-copy markers:
 *   (...)  inline aside, hidden in the compact view
 *   {...}  paragraph-level aside, hidden in the compact view
 *   [...]  not an aside, just shown as (...) in both views
 *
 * The full view drops `{}` and keeps the text.
 */

const CLOSERS = { '(': ')', '{': '}' } as const;

type Opener = keyof typeof CLOSERS;

type Segment =
  { type: 'text'; value: string } | { type: 'aside'; delimiter: Opener; children: Segment[] };

interface Frame {
  opener: Opener | null;
  segments: Segment[];
  text: string;
}

export interface ProfileTextToken {
  text: string;
  /** Inside a `(...)` aside, i.e. the part that gets the marker. */
  aside: boolean;
  /** Inside any aside, `{}` included. Dropped in the compact view. */
  hidden: boolean;
}

export interface ProfileAside {
  /** Position in `compact` where this aside belongs. */
  index: number;
  /** Aside copy, including the space the compact view drops before it. */
  text: string;
}

export interface ProfileParagraph {
  /** Full copy, ready to render. Braces are gone and `[]` is now `()`. */
  tokens: ProfileTextToken[];
  /** Compact copy, with every aside removed and spacing cleaned up. */
  compact: string;
  /** Inline asides and where to insert them into `compact`. */
  asides: ProfileAside[];
  /** True when the paragraph contains any aside, so the toggle is useful. */
  hasAside: boolean;
}

const isOpener = (char: string): char is Opener => char === '(' || char === '{';
const isCloser = (char: string): char is ')' | '}' => char === ')' || char === '}';

function flush(frame: Frame) {
  if (!frame.text) return;
  const value = frame.text.replace(/\[/g, '(').replace(/\]/g, ')');
  frame.segments.push({ type: 'text', value });
  frame.text = '';
}

function literal(segment: Segment): string {
  if (segment.type === 'text') return segment.value;
  return `${segment.delimiter}${segment.children.map(literal).join('')}${CLOSERS[segment.delimiter]}`;
}

function render(segment: Segment): string {
  if (segment.type === 'text') return segment.value;
  if (segment.delimiter === '{') return segment.children.map(render).join('');
  return `(${segment.children.map(render).join('')})`;
}

function hasAside(segments: Segment[]): boolean {
  return segments.some((segment) => segment.type === 'aside');
}

function pushToken(tokens: ProfileTextToken[], text: string, aside: boolean, hidden: boolean) {
  if (!text) return;
  const last = tokens[tokens.length - 1];
  if (last && last.aside === aside && last.hidden === hidden) last.text += text;
  else tokens.push({ text, aside, hidden });
}

function toTokens(
  segments: Segment[],
  aside: boolean,
  hidden: boolean,
  tokens: ProfileTextToken[],
) {
  for (const segment of segments) {
    if (segment.type === 'text') {
      pushToken(tokens, segment.value, aside, hidden);
      continue;
    }

    if (segment.delimiter === '{') {
      toTokens(segment.children, aside, true, tokens);
      continue;
    }

    pushToken(tokens, segment.delimiter, true, true);
    toTokens(segment.children, true, true, tokens);
    pushToken(tokens, CLOSERS[segment.delimiter], true, true);
  }
}

function clean(text: string): string {
  return text
    .replace(/\s+/g, ' ')
    .replace(/([,.;:!?])\s+\1/g, '$1')
    .replace(/\s+([,.;:!?])/g, '$1')
    .trim();
}

function droppedAfter(before: string, compact: string, index: number, next?: Segment): string {
  if (next?.type !== 'text') return '';

  const suffix = compact.slice(index);
  const leading = next.value.match(/^\s*/)?.[0] ?? '';
  const dropped = leading && !/^\s/.test(suffix) ? ' ' : '';
  const char = next.value.slice(leading.length)[0];
  if (
    /[,.;:!?]/.test(char ?? '') &&
    before.endsWith(char!) &&
    !suffix.trimStart().startsWith(char!)
  ) {
    return dropped + char;
  }
  return dropped;
}

export function parseProfileText(input: string): ProfileParagraph {
  const root: Frame = { opener: null, segments: [], text: '' };
  const stack: Frame[] = [root];

  for (const char of input) {
    const frame = stack[stack.length - 1];

    if (isOpener(char)) {
      flush(frame);
      stack.push({ opener: char, segments: [], text: '' });
      continue;
    }

    if (isCloser(char) && frame.opener && CLOSERS[frame.opener] === char) {
      flush(frame);
      stack.pop();
      stack[stack.length - 1].segments.push({
        type: 'aside',
        delimiter: frame.opener,
        children: frame.segments,
      });
      continue;
    }

    frame.text += char;
  }

  // An opener without its closer is plain text, closer included only if it was there.
  while (stack.length > 1) {
    const frame = stack.pop()!;
    flush(frame);
    stack[stack.length - 1].text += `${frame.opener}${frame.segments.map(literal).join('')}`;
  }

  flush(root);

  const tokens: ProfileTextToken[] = [];
  toTokens(root.segments, false, false, tokens);

  const compact = clean(
    root.segments.map((segment) => (segment.type === 'text' ? segment.value : '')).join(''),
  );

  const asides: ProfileAside[] = [];
  let before = '';
  for (const [index, segment] of root.segments.entries()) {
    if (segment.type !== 'aside') {
      before += segment.value;
      continue;
    }
    const at = clean(before).length;
    asides.push({
      index: at,
      text: `${before.match(/\s*$/)?.[0] ?? ''}${render(segment)}${droppedAfter(
        clean(before),
        compact,
        at,
        root.segments[index + 1],
      )}`,
    });
  }

  return { tokens, compact, asides, hasAside: hasAside(root.segments) };
}
