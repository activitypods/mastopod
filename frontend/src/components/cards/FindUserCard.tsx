import { useTranslate } from '@refinedev/core';
import { Card, Input, Typography } from 'antd';
import { useNavigate } from 'react-router';

const FindUserCard = ({ stripCard = false }: { stripCard?: boolean }) => {
  const navigate = useNavigate();
  const translate = useTranslate();

  const search = (
    <Input.Search
      placeholder="@user@instance.com"
      allowClear
      onSearch={value => value.trim() && navigate(`/actor/${value.trim()}`)}
    />
  );

  if (stripCard) return search;

  return (
    <Card
      title={<span style={{ color: '#fff' }}>{translate('app.card.find_user')}</span>}
      styles={{ header: { background: 'linear-gradient(135deg, #74A6F0 0%, #A7C340 100%)' } }}
    >
      <Typography.Paragraph type="secondary">{translate('app.helper.find_user')}</Typography.Paragraph>
      {search}
    </Card>
  );
};

export default FindUserCard;
