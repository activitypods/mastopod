import type { ReactNode } from 'react';
import { Avatar, Space, Typography } from 'antd';
import { UserOutlined } from '@ant-design/icons';
import { Link } from 'react-router';

import LikeButton from '../buttons/LikeButton';
import BoostButton from '../buttons/BoostButton';
import ReplyButton from '../buttons/ReplyButton';
import RelativeDate from '../RelativeDate';
import useActor from '../../hooks/useActor';
import useCollection from '../../hooks/useCollection';
import { arrayOf, getId } from '../../utils';

type Props = { object: any; activity?: any; objectUri: string; children: ReactNode };

/** Author, content and actions of a post */
const BaseActivityBlock = ({ object, activity, objectUri, children }: Props) => {
  const actor = useActor(object?.attributedTo || activity?.actor);
  const recipient = getId(activity?.actor) || getId(arrayOf(object?.attributedTo)[0]);

  const replies = useCollection(getId(object?.replies));
  const likes = useCollection(getId(object?.likes));
  const shares = useCollection(getId(object?.shares));

  // The recipient's Pod updates its collections asynchronously, so we don't refetch them
  const update = (collection: typeof likes) => (added: boolean, item: string) =>
    added ? collection.addItem(item) : collection.removeItem(item);
  const published = object?.published || activity?.published || object?.['dc:created'];

  return (
    <>
      <div style={{ position: 'relative', paddingLeft: 64, minHeight: 50 }}>
        <Link to={`/actor/${actor.username}`}>
          <Avatar
            src={actor.image}
            icon={!actor.image && <UserOutlined />}
            size={50}
            style={{ position: 'absolute', top: 0, left: 0 }}
          />
          <Typography.Paragraph ellipsis style={{ margin: 0, paddingRight: 64, color: 'black' }}>
            <strong>{actor.name}</strong>{' '}
            <Typography.Text type="secondary" italic>
              {actor.username}
            </Typography.Text>
          </Typography.Paragraph>
        </Link>
        {published && (
          <div style={{ position: 'absolute', top: 0, right: 0 }}>
            <RelativeDate date={published} />
          </div>
        )}
        {children}
      </div>
      <Space style={{ paddingLeft: 64, paddingTop: 12, width: '100%', justifyContent: 'space-between' }}>
        <ReplyButton objectUri={objectUri} numReplies={replies.totalItems} />
        <BoostButton
          objectUri={objectUri}
          recipient={recipient}
          numBoosts={shares.totalItems}
          shares={shares.items}
          onChange={update(shares)}
        />
        <LikeButton objectUri={objectUri} recipient={recipient} numLikes={likes.totalItems} onChange={update(likes)} />
      </Space>
    </>
  );
};

export default BaseActivityBlock;
