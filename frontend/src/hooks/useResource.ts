import { useQuery } from '@tanstack/react-query';

import { authProvider } from '../providers';
import { fetchResource } from '../utils/fetchResource';

const useResource = (uri?: string) =>
  useQuery({
    queryKey: ['resource', uri],
    queryFn: () => fetchResource(uri!, authProvider.getSession() ?? undefined),
    enabled: !!uri,
    staleTime: Infinity,
    retry: false
  });

export default useResource;
