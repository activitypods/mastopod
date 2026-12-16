import { useGetIdentity, useTranslate } from '@refinedev/core';
import { RetweetOutlined } from '@ant-design/icons';

import CountButton from './CountButton';
import useActivityOutbox from '../../hooks/useActivityOutbox';
import { getId } from '../../utils';
import { ACTIVITY_TYPES } from '../../utils/activities';
import { PUBLIC_URI } from '../../config/jsonld';
import type { Identity } from '../../types';

type Props = {
  objectUri: string;
  recipient?: string;
  numBoosts?: number;
  shares: any[];
  onChange?: (added: boolean, item: string) => void;
};

const BoostButton = ({ objectUri, recipient, numBoosts, shares, onChange }: Props) => {
  const outbox = useActivityOutbox();
  const translate = useTranslate();
  const { data: identity } = useGetIdentity<Identity>();

  // The Announce activity of the user, if they already boosted it
  const share = shares.map(getId).find(uri => outbox.owner && uri?.startsWith(`${outbox.owner}/`));

  const toggle = async () => {
    try {
      if (share) {
        await outbox.post(
          { type: ACTIVITY_TYPES.UNDO, actor: outbox.owner, object: share, to: recipient },
          'app.notification.post_unboosted'
        );
        onChange?.(false, share);
      } else {
        const uri = await outbox.post(
          {
            type: ACTIVITY_TYPES.ANNOUNCE,
            actor: outbox.owner,
            object: objectUri,
            to: [identity?.webIdData?.followers, recipient, PUBLIC_URI].filter(Boolean)
          },
          'app.notification.post_boosted'
        );
        if (uri) onChange?.(true, uri);
      }
    } catch {
      // Already notified
    }
  };

  return (
    <CountButton
      title={translate('app.action.boost')}
      icon={<RetweetOutlined />}
      active={!!share}
      count={numBoosts}
      onClick={toggle}
    />
  );
};

export default BoostButton;
