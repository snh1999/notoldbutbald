import { expect, test } from 'vitest';
import { count, render } from './helpers.ts';

test('every :::decision block becomes an article with marked fields', async () => {
  const html = await render('interview-khichuri');

  expect(count(html, '<article class="decision"')).toBe(6);
  expect(html).not.toContain(':::decision');
  expect(html).toContain('data-field="title"');
  expect(html).toContain('data-field="context"');
  expect(html).toContain('data-field="alternatives"');
  expect(html).toContain('data-field="consequences"');
});

test('a decision with any core field is core, otherwise extra', async () => {
  const html = await render('interview-khichuri');

  expect(html).toMatch(/<article[^>]*class="decision"[^>]*data-tier="core"/);
  expect(html).toMatch(/<article[^>]*class="decision"[^>]*data-tier="extra"/);
});

test('a soft-wrapped field stays one paragraph', async () => {
  const html = await render('interview-khichuri');

  // The context line wraps in the markdown; the continuation must not become
  // an unlabelled paragraph of its own.
  expect(html).toMatch(/<p data-field="context">(?:(?!<\/p>)[\s\S])*would undercut the pitch\./);
});
