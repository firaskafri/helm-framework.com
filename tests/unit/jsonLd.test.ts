import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildFrameworkJsonLd,
  buildWebsiteJsonLd,
  buildWebPageJsonLd,
} from '../../src/lib/jsonLd';
import {
  LEAPWARD,
  SITE_AUTHOR_ID,
  SITE_AUTHOR_URL,
  SITE_ORIGIN,
} from '../../src/data/site';
import { CONTENT_LICENSE_URL } from '../../src/data/content-license.mjs';

test('HELM remains authored by Firas with Leapward identified only as his workplace', () => {
  const homeUrl = `${SITE_ORIGIN}/`;
  const framework = buildFrameworkJsonLd(homeUrl);
  const website = buildWebsiteJsonLd(homeUrl);
  const creator = framework.creator as Record<string, unknown>;
  assert.equal(framework['@type'], 'CreativeWork');
  assert.equal(framework['@id'], `${homeUrl}#framework`);
  assert.equal(framework.license, CONTENT_LICENSE_URL);
  assert.equal(creator['@type'], 'Person');
  assert.equal(creator['@id'], SITE_AUTHOR_ID);
  assert.equal(creator.url, SITE_AUTHOR_URL);
  assert.deepEqual(creator.worksFor, {
    '@type': 'Organization',
    '@id': LEAPWARD.id,
    name: LEAPWARD.name,
    url: LEAPWARD.url,
  });
  assert.deepEqual(website.author, creator);
  assert.deepEqual(website.about, { '@id': framework['@id'] });
  for (const schema of [framework, website]) {
    assert.equal(Object.hasOwn(schema, 'publisher'), false);
    assert.equal(Object.hasOwn(schema, 'copyrightHolder'), false);
  }
  const page = buildWebPageJsonLd({
    headline: 'Foundation',
    description: 'Six principles.',
    url: `${homeUrl}foundation`,
    homeUrl,
  });
  assert.deepEqual(page.author, { '@id': SITE_AUTHOR_ID });
  assert.notEqual(creator['@id'], LEAPWARD.id);
});
