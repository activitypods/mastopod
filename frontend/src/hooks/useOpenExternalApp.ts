import { useCallback } from 'react';
import { useGetIdentity } from '@refinedev/core';

import { urlJoin } from '../utils';
import type { Identity } from '../types';

/** Link to the Pod provider, which opens the app registered for the given type */
const useOpenExternalApp = () => {
  const { data: identity } = useGetIdentity<Identity>();
  return useCallback(
    (type?: string, uri?: string, mode?: string) => {
      if (!identity?.id) return undefined;
      const searchParams = new URLSearchParams();
      if (type) searchParams.set('type', type);
      if (uri) searchParams.set('uri', uri);
      if (mode) searchParams.set('mode', mode);
      return `${urlJoin(identity.id, 'openApp')}?${searchParams.toString()}`;
    },
    [identity]
  );
};

export default useOpenExternalApp;
