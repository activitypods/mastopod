import { useTranslate } from '@refinedev/core';
import { StarFilled, StarOutlined } from '@ant-design/icons';

import CountButton from './CountButton';
import useActivityOutbox from '../../hooks/useActivityOutbox';
import useCollection from '../../hooks/useCollection';
import { getId } from '../../utils';
import { ACTIVITY_TYPES } from '../../utils/activities';

type Props = {
  objectUri: string;
  recipient?: string;
  numLikes?: number;
  onChange?: (added: boolean, item: string) => void;
};

const LikeButton = ({ objectUri, recipient, numLikes, onChange }: Props) => {
  const outbox = useActivityOutbox();
  const translate = useTranslate();
  const { items: liked } = useCollection('liked', { liveUpdates: true });

  const isLiked = liked.some(item => getId(item) === objectUri);

  const toggle = async () => {
    try {
      await outbox.post(
        isLiked
          ? {
              type: ACTIVITY_TYPES.UNDO,
              actor: outbox.owner,
              object: { type: ACTIVITY_TYPES.LIKE, object: objectUri },
              to: recipient
            }
          : { type: ACTIVITY_TYPES.LIKE, actor: outbox.owner, object: objectUri, to: recipient },
        isLiked ? 'app.notification.post_like_removed' : 'app.notification.post_liked'
      );
      onChange?.(!isLiked, outbox.owner!);
    } catch {
      // Already notified
    }
  };

  return (
    <CountButton
      title={translate('app.action.like')}
      icon={isLiked ? <StarFilled /> : <StarOutlined />}
      active={isLiked}
      count={numLikes}
      onClick={toggle}
    />
  );
};

export default LikeButton;
