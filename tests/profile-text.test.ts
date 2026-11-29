import { expect, test } from 'vitest';
import { parseProfileText } from '../src/lib/profile-text.ts';

const full = (text: string) =>
  parseProfileText(text)
    .tokens.map((token) => token.text)
    .join('');

const fromPieces = (text: string) => {
  const paragraph = parseProfileText(text);
  let result = '';
  let at = 0;
  for (const aside of paragraph.asides) {
    result += paragraph.compact.slice(at, aside.index) + aside.text;
    at = aside.index;
  }
  return result + paragraph.compact.slice(at);
};

test('plain text is unchanged', () => {
  const paragraph = parseProfileText('Hello world.');

  expect(paragraph.compact).toBe('Hello world.');
  expect(full('Hello world.')).toBe('Hello world.');
  expect(paragraph.hasAside).toBe(false);
});

test('parenthetical asides are hidden in compact and kept in full', () => {
  const text = 'I explored JavaScript (please do not bully me), and it clicked.';
  const paragraph = parseProfileText(text);

  expect(paragraph.compact).toBe('I explored JavaScript, and it clicked.');
  expect(full(text)).toBe(text);
  expect(paragraph.tokens).toContainEqual({
    text: '(please do not bully me)',
    aside: true,
    hidden: true,
  });
});

test('square brackets render as parentheses in full', () => {
  expect(full('a [b] c')).toBe('a (b) c');
  expect(parseProfileText('a [b] c').compact).toBe('a (b) c');
});

test('nested asides are removed together in compact', () => {
  const text = 'older (with [wiser] brain) choices';

  expect(parseProfileText(text).compact).toBe('older choices');
  expect(full(text)).toBe('older (with (wiser) brain) choices');
});

test('a paragraph wrapped in braces is hidden in compact', () => {
  const paragraph = parseProfileText('{Jokes aside, a long story.}');

  expect(paragraph.compact).toBe('');
  expect(paragraph.hasAside).toBe(true);
  expect(full('{Jokes aside, a long story.}')).toBe('Jokes aside, a long story.');
});

test('braces inside a sentence are dropped in full and hidden in compact', () => {
  expect(parseProfileText('a {secret} b').compact).toBe('a b');
  expect(full('a {secret} b')).toBe('a secret b');
});

test('unmatched brackets stay literal', () => {
  expect(parseProfileText('a (b').compact).toBe('a (b');
  expect(full('a (b')).toBe('a (b');
  expect(parseProfileText('a ] b').compact).toBe('a ) b');
});

test('removed asides do not leave stray spaces before punctuation', () => {
  expect(parseProfileText('one (aside) , two').compact).toBe('one, two');
  expect(parseProfileText('one (aside).').compact).toBe('one.');
  expect(parseProfileText('one. (aside). Two').compact).toBe('one. Two');
});

test('asides slot back into the compact copy at their recorded positions', () => {
  const text = 'I explored JavaScript (please do not bully me), and it clicked.';

  expect(fromPieces(text)).toBe(text);
  expect(fromPieces('one. (aside). Two')).toBe('one. (aside). Two');
});

test('empty input has no compact text', () => {
  expect(parseProfileText('').compact).toBe('');
});
