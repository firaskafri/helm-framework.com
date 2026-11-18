import {
  SITE_NAME,
  SITE_FULL_NAME,
  SITE_AUTHOR,
  SITE_AUTHOR_URL,
  SITE_AUTHOR_ID,
  SITE_AUTHOR_LINKEDIN_URL,
  LEAPWARD,
  SITE_DESCRIPTION,
} from '../data/site';
import { SOCIAL_IMAGE_PATH } from '../data/social';
import { CONTENT_LICENSE_URL } from '../data/content-license.mjs';

/** JSON embedded in HTML must not be able to terminate its script element. */
export function serializeJsonLd(value: Record<string, unknown>): string {
  return JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

export interface BreadcrumbItem {
  name: string;
  url: string;
}

export function buildBreadcrumbList(
  crumbs: BreadcrumbItem[],
): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((crumb, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: crumb.name,
      item: crumb.url,
    })),
  };
}

export interface WebPageOptions {
  headline: string;
  description: string;
  url: string;
  homeUrl: string;
  /** Defaults to `'WebPage'`. */
  type?: string;
  version?: string;
  datePublished?: Date;
  dateModified?: Date;
}

function authorJsonLd(): Record<string, unknown> {
  return {
    '@type': 'Person',
    '@id': SITE_AUTHOR_ID,
    name: SITE_AUTHOR,
    url: SITE_AUTHOR_URL,
    sameAs: [SITE_AUTHOR_LINKEDIN_URL],
    worksFor: {
      '@type': 'Organization',
      '@id': LEAPWARD.id,
      name: LEAPWARD.name,
      url: LEAPWARD.url,
    },
  };
}

export function buildFrameworkJsonLd(homeUrl: string): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    '@id': `${homeUrl}#framework`,
    name: `${SITE_NAME} — ${SITE_FULL_NAME}`,
    url: homeUrl,
    description: SITE_DESCRIPTION,
    creator: authorJsonLd(),
    license: CONTENT_LICENSE_URL,
    inLanguage: 'en',
  };
}

export function buildWebsiteJsonLd(homeUrl: string): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${homeUrl}#website`,
    name: SITE_NAME,
    alternateName: SITE_FULL_NAME,
    url: homeUrl,
    description: SITE_DESCRIPTION,
    inLanguage: 'en',
    author: authorJsonLd(),
    about: { '@id': `${homeUrl}#framework` },
  };
}

export function buildWebPageJsonLd({
  headline,
  description,
  url,
  homeUrl,
  type = 'WebPage',
  version,
  datePublished,
  dateModified,
}: WebPageOptions): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': type,
    '@id': `${url}#webpage`,
    name: headline,
    headline,
    description,
    url,
    inLanguage: 'en',
    isPartOf: { '@id': `${homeUrl}#website` },
    author: { '@id': SITE_AUTHOR_ID },
    image: new URL(SOCIAL_IMAGE_PATH, homeUrl).href,
    license: CONTENT_LICENSE_URL,
    ...(version && { version }),
    ...(datePublished && { datePublished: datePublished.toISOString() }),
    ...(dateModified && { dateModified: dateModified.toISOString() }),
  };
}
