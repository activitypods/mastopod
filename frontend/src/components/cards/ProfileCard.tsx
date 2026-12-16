import { Avatar, Card, Skeleton, Typography } from 'antd';
import { UserOutlined } from '@ant-design/icons';

import FollowButton from '../buttons/FollowButton';
import EditProfileButton from '../buttons/EditProfileButton';
import type { Actor } from '../../types';

const ProfileCard = ({ actor }: { actor: Actor }) => (
  <Card styles={{ body: { padding: 0 } }}>
    <div className="app-gradient" style={{ height: 85, position: 'relative' }}>
      <div style={{ position: 'absolute', top: 10, left: 0, right: 0, textAlign: 'center' }}>
        {actor.isLoading ? (
          <Skeleton.Avatar active size={150} />
        ) : (
          <Avatar src={actor.image} icon={!actor.image && <UserOutlined />} size={150} style={{ background: 'grey' }} />
        )}
      </div>
    </div>
    <div style={{ padding: '90px 24px 24px', textAlign: 'center' }}>
      {actor.isLoading ? (
        <Skeleton active paragraph={false} />
      ) : (
        <Typography.Title level={3} style={{ margin: 0 }}>
          {actor.name}
        </Typography.Title>
      )}
      <Typography.Paragraph ellipsis type="secondary">
        {actor.username}
      </Typography.Paragraph>
      {actor.isLoggedUser ? <EditProfileButton /> : actor.uri && <FollowButton actorUri={actor.uri} />}
    </div>
  </Card>
);

export default ProfileCard;
