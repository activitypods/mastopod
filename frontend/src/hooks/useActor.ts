import { useMemo } from 'react';
import { useGetIdentity } from '@refinedev/core';
import { useQuery } from '@tanstack/react-query';

import useResource from './useResource';
import { authProvider } from '../providers';
import { arrayOf, formatUsername, getId, literal } from '../utils';
import { fetchResource } from '../utils/fetchResource';
import type { Actor, Identity } from '../types';

const useActor = (actorUriOrList?: any): Actor => {
  const { data: identity } = useGetIdentity<Identity>();

  // PeerTube posts as an account and a channel
  const actorUri = Array.isArray(actorUriOrList)
    ? getId(actorUriOrList.find(actor => actor?.type === 'Person') ?? actorUriOrList[0])
    : getId(actorUriOrList);

  const { data: actor, isLoading } = useResource(actorUri);

  // The profile of ActivityPods users, which may only be readable by their contacts
  const profileUri = typeof actor?.url === 'string' ? actor.url : undefined;
  const { data: profile, isLoading: isProfileLoading } = useQuery({
    queryKey: ['profile', profileUri],
    queryFn: () => fetchResource(profileUri!, authProvider.getSession() ?? undefined).catch(() => null),
    enabled: !!profileUri,
    staleTime: Infinity,
    retry: false
  });

  const name = literal(
    profile?.['vcard:given-name'] || actor?.name || actor?.['foaf:nick'] || actor?.preferredUsername
  );

  const image = useMemo(() => {
    let image = profile?.['vcard:photo'] || actor?.icon;
    if (Array.isArray(image)) image = [...image].sort((a, b) => (b?.height ?? 0) - (a?.height ?? 0))[0];
    return image?.url || image;
  }, [actor, profile]);

  return {
    ...actor,
    uri: actorUri,
    name,
    image: arrayOf(image)[0],
    username: actorUri && formatUsername(actorUri),
    isLoggedUser: !!actorUri && actorUri === identity?.id,
    isLoading: !!actorUri && (isLoading || (!!profileUri && isProfileLoading))
  };
};

export default useActor;
