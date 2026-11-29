import { expect, test } from 'vitest';
import { count, render } from './helpers.ts';

test('each ## heading and its content become an addressable section', async () => {
  const html = await render('interview-khichuri');

  expect(count(html, 'data-section="')).toBe(8);
  expect(html).toContain('<section id="snapshot" data-section="snapshot"');
  expect(html).toContain('<h2 id="snapshot">Snapshot</h2>');
});

test('h3 headings stay inside their parent section', async () => {
  const html = await render('tgui');

  expect(html).not.toContain('data-section="committed-build');
  expect(html).toContain('data-section="technical-breakdown"');
});
