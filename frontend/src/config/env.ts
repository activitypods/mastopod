import { clientId } from 'virtual:app-manifest';

export const CLIENT_ID = clientId;

/** The name of app-manifest.json (see vite.config.ts) */
export const APP_NAME = import.meta.env.VITE_APP_NAME as string;
/** Used when the browser's language is not available */
export const APP_LANG = (import.meta.env.VITE_APP_LANG as string) || 'en';

export const SHAPE_REPOSITORY_URL = 'https://shapes.activitypods.org/';

/** When set, the login page offers this single Pod provider instead of the public list */
export const DEFAULT_POD_PROVIDER = import.meta.env.VITE_POD_PROVIDER_URL as string | undefined;

export const ORGANIZATION_NAME = import.meta.env.VITE_ORGANIZATION_NAME as string | undefined;
export const ORGANIZATION_URL = import.meta.env.VITE_ORGANIZATION_URL as string | undefined;

export const ISSUES_URL = 'https://github.com/activitypods/mastopod/issues';
