import { useTranslate } from '@refinedev/core';
import { Avatar, Typography } from 'antd';
import { RetweetOutlined } from '@ant-design/icons';

import useActor from '../../hooks/useActor';

const BoostBanner = ({ activity }: { activity: any }) => {
  const actor = useActor(activity.actor || activity.attributedTo);
  const translate = useTranslate();

  return (
    <div style={{ paddingLeft: 64, paddingBottom: 8, position: 'relative' }}>
      <Avatar src={actor.image} size={20} style={{ position: 'absolute', top: 0, left: 30 }} />
      <Typography.Text type="secondary" style={{ fontSize: 13 }}>
        <RetweetOutlined /> {translate('app.message.actor_boosted', { actor: actor.name })}
      </Typography.Text>
    </div>
  );
};

export default BoostBanner;
