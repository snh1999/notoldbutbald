import { expect, test } from 'vitest';
import { render } from './helpers.ts';

test('owner markers become visible marks and leave the raw syntax behind', async () => {
  const html = await render('interview-khichuri');

  expect(html).toContain('<mark data-owner-todo="">');
  expect(html).not.toContain('[OWNER:');
});

test('the placeholder tailline page keeps its owner questions', async () => {
  const html = await render('tailline');

  expect(html).toContain('<mark data-owner-todo="">');
  expect(html).not.toContain('[OWNER:');
});
