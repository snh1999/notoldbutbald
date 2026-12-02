import { expect, test } from 'vitest';
import { render } from './helpers.ts';

test('core and extra tags never reach the visible text', async () => {
  const html = await render('interview-khichuri');

  expect(html).toContain('data-tier="core"');
  expect(html).toContain('data-tier="extra"');
  expect(html).not.toContain('[core]');
  expect(html).not.toContain('[extra]');
});

test('a standalone tier tag applies to the next block', async () => {
  const html = await render('tgui');

  expect(html).toMatch(/<article[^>]*data-tier="core"[^>]*class="decision"/);
});
