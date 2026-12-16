import { useCallback } from 'react';
import { useNotification, useTranslate } from '@refinedev/core';
import { useOutbox } from '@activitypods/refine-hooks';

import { JSON_CONTEXT } from '../config/jsonld';

/** Post an activity, notifying the user of the result */
const useActivityOutbox = () => {
  const outbox = useOutbox({ jsonContext: JSON_CONTEXT });
  const { open } = useNotification();
  const translate = useTranslate();

  const post = useCallback(
    async (activity: Record<string, any>, successMessage?: string) => {
      try {
        const uri = await outbox.post(activity);
        if (successMessage) open?.({ type: 'success', message: translate(successMessage) });
        return uri;
      } catch (e: any) {
        open?.({
          type: 'error',
          message: translate('app.notification.activity_send_error', { error: e.message })
        });
        throw e;
      }
    },
    [outbox, open, translate]
  );

  return { post, owner: outbox.owner, url: outbox.url };
};

export default useActivityOutbox;
