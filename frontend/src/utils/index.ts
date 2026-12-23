export { arrayOf } from '@activitypods/refine-providers';

export const getId = (value: any): string | undefined =>
  typeof value === 'string' ? value : value?.id || value?.['@id'];

export const urlJoin = (base: string, path: string): string =>
  `${base.replace(/\/+$/, '')}/${path.replace(/^\/+/, '')}`;

/** Mastodon-style handle from an actor URI, e.g. https://pod.org/alice -> @alice@pod.org */
export const formatUsername = (uri: string): string => {
  const url = new URL(uri);
  const username = url.pathname.replace(/\/+$/, '').split('/').slice(-1)[0].replace(/^@+/, '');
  return `@${username}@${url.host}`;
};

/** Value of a property which may be a language map entry (e.g. { '@value': 'Alice', '@language': 'en' }) */
export const literal = (value: any): string | undefined =>
  value && typeof value === 'object' && !Array.isArray(value) ? value['@value'] : value;

/** URL of a link or image, given as a string or an object */
export const urlOf = (value: any): string | undefined => {
  const first = Array.isArray(value) ? value[0] : value;
  if (!first || typeof first === 'string') return first || undefined;
  return first.href || urlOf(first.url) || first.id;
};
