import { fetchWithSession, type AuthSession } from '@activitypods/refine-providers';

/** Read a resource as the logged-in user. Remote servers (Mastodon...) are asked for ActivityStreams. */
export const fetchResource = async (uri: string, session?: AuthSession) => {
  const isLocal = session?.webId && new URL(uri).origin === new URL(session.webId).origin;
  const { json } = await fetchWithSession(
    uri,
    isLocal ? {} : { headers: { Accept: 'application/activity+json' } },
    session
  );
  return json as Record<string, any>;
};
