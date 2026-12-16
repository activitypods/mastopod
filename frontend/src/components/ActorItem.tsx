import { useTranslate } from '@refinedev/core';
import { Avatar, Button, List, Skeleton } from 'antd';
import { DeleteOutlined, UserOutlined } from '@ant-design/icons';
import { Link } from 'react-router';

import useActor from '../hooks/useActor';
import useActivityOutbox from '../hooks/useActivityOutbox';
import { ACTIVITY_TYPES } from '../utils/activities';

const ActorItem = ({ actorUri, unfollowButton = false }: { actorUri: string; unfollowButton?: boolean }) => {
  const actor = useActor(actorUri);
  const outbox = useActivityOutbox();
  const translate = useTranslate();

  const unfollow = () =>
    outbox
      .post(
        {
          type: ACTIVITY_TYPES.UNDO,
          actor: outbox.owner,
          object: { type: ACTIVITY_TYPES.FOLLOW, object: actorUri, actor: outbox.owner },
          to: actorUri
        },
        'app.notification.actor_unfollowed'
      )
      .catch(() => undefined);

  return (
    <List.Item
      actions={
        unfollowButton
          ? [
              <Button
                key="unfollow"
                type="text"
                icon={<DeleteOutlined />}
                title={translate('app.action.unfollow')}
                onClick={unfollow}
              />
            ]
          : undefined
      }
    >
      <Skeleton avatar title={false} active loading={actor.isLoading}>
        <List.Item.Meta
          avatar={<Avatar src={actor.image} icon={!actor.image && <UserOutlined />} />}
          title={<Link to={`/actor/${actor.username}`}>{actor.name || actor.username}</Link>}
          description={actor.username}
        />
      </Skeleton>
    </List.Item>
  );
};

export default ActorItem;
