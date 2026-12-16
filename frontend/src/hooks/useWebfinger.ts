import { useQuery } from '@tanstack/react-query';

import { authProvider } from '../providers';
import { fetchWithSession } from '@activitypods/refine-providers';

const resolveHandle = async (handle: string) => {
  const [, username, host] = handle.split('@');
  if (!host) return null;
  // A host with a port is most likely a local instance
  const protocol = host.includes(':') ? 'http' : 'https';
  const url = `${protocol}://${host}/.well-known/webfinger?resource=acct:${username}@${host}`;
  for (const accept of ['application/jrd+json', 'application/json', 'application/activity+json']) {
    try {
      const { json } = await fetchWithSession(
        url,
        { headers: { Accept: accept } },
        authProvider.getSession() ?? undefined
      );
      const link = json?.links?.find((l: any) => l.type === 'application/activity+json');
      if (link) return link.href as string;
    } catch {
      // Try with another Accept header
    }
  }
  return null;
};

/** Actor URI of a @user@host handle, or of a full URI */
const useWebfinger = (handle?: string) =>
  useQuery({
    queryKey: ['webfinger', handle],
    queryFn: () => (handle!.startsWith('http') ? handle! : resolveHandle(handle!)),
    enabled: !!handle,
    staleTime: Infinity,
    retry: false
  });

export default useWebfinger;
