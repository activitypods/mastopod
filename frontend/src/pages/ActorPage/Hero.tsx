import { Avatar, Grid, Space, Typography } from 'antd';
import { UserOutlined } from '@ant-design/icons';

import FollowButton from '../../components/buttons/FollowButton';
import SendDirectMessageButton from '../../components/buttons/SendDirectMessageButton';
import { useActorContext } from './ActorContext';

const Hero = () => {
  const actor = useActorContext();
  const screens = Grid.useBreakpoint();
  const size = screens.sm ? 100 : 80;

  return (
    <div style={{ background: '#fff', padding: '24px 0' }}>
      <div className="app-container" style={{ display: 'flex', gap: 24, alignItems: 'center', flexWrap: 'wrap' }}>
        <Avatar src={actor.image} icon={!actor.image && <UserOutlined />} size={size} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <Typography.Title level={screens.sm ? 2 : 4} style={{ margin: 0 }}>
            {actor.name}
          </Typography.Title>
          <Typography.Text italic type="secondary">
            {actor.username}
          </Typography.Text>
        </div>
        {actor.uri && !actor.isLoggedUser && (
          <Space>
            <SendDirectMessageButton actorUri={actor.uri} />
            <FollowButton actorUri={actor.uri} />
          </Space>
        )}
      </div>
    </div>
  );
};

export default Hero;
