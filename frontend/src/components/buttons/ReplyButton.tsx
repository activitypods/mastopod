import { useTranslate } from '@refinedev/core';
import { Button, Space, Tooltip, Typography } from 'antd';
import { RollbackOutlined } from '@ant-design/icons';
import { Link } from 'react-router';

const ReplyButton = ({ objectUri, numReplies }: { objectUri: string; numReplies?: number }) => {
  const translate = useTranslate();
  return (
    <Space size={0}>
      <Tooltip title={translate('app.action.reply')}>
        <Link to={`/activity/${encodeURIComponent(objectUri)}#reply`}>
          <Button type="text" shape="circle" aria-label={translate('app.action.reply')} icon={<RollbackOutlined />} />
        </Link>
      </Tooltip>
      {!!numReplies && <Typography.Text type="secondary">{numReplies}</Typography.Text>}
    </Space>
  );
};

export default ReplyButton;
