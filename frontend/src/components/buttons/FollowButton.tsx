import { useTranslate } from '@refinedev/core';
import { Button, type ButtonProps } from 'antd';

import useActivityOutbox from '../../hooks/useActivityOutbox';
import useCollection from '../../hooks/useCollection';
import { getId } from '../../utils';
import { ACTIVITY_TYPES } from '../../utils/activities';

const FollowButton = ({ actorUri, ...rest }: { actorUri: string } & ButtonProps) => {
  const outbox = useActivityOutbox();
  const translate = useTranslate();
  const { items: following } = useCollection('following', { liveUpdates: true });

  const isFollowing = following.some(item => getId(item) === actorUri);

  const toggle = () =>
    outbox
      .post(
        isFollowing
          ? {
              type: ACTIVITY_TYPES.UNDO,
              actor: outbox.owner,
              object: { type: ACTIVITY_TYPES.FOLLOW, object: actorUri },
              to: actorUri
            }
          : { type: ACTIVITY_TYPES.FOLLOW, actor: outbox.owner, object: actorUri, to: actorUri },
        isFollowing ? 'app.notification.actor_unfollowed' : 'app.notification.actor_followed'
      )
      .catch(() => undefined);

  return (
    <Button type="primary" onClick={toggle} {...rest}>
      {translate(isFollowing ? 'app.action.unfollow' : 'app.action.follow')}
    </Button>
  );
};

export default FollowButton;
