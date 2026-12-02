import { expect, test } from 'vitest';
import { render } from './helpers.ts';

test('a missing screenshot renders a placeholder, never a broken image', async () => {
  const html = await render('interview-khichuri');

  const missing = html.split('<figure data-side="right" data-media-missing="">').slice(1);

  expect(missing).toHaveLength(2);
  expect(html).toContain('class="media-placeholder"');
  expect(html).toContain('<figcaption>Dashboard</figcaption>');
  for (const figure of missing) expect(figure.split('</figure>')[0]).not.toContain('<img');
});

test('a media hint sets the section media side', async () => {
  const html = await render('interview-khichuri');

  expect(html).toContain('data-section="snapshot" data-media-side="right"');
});
