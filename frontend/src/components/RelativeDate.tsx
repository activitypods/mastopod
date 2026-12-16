import dayjs from 'dayjs';
import { Typography } from 'antd';
import { useTranslation } from 'react-i18next';

const RelativeDate = ({ date }: { date: string }) => {
  // Re-rendered when the language changes
  useTranslation();
  return (
    <Typography.Text type="secondary" style={{ fontSize: 13 }} title={dayjs(date).format('LLL')}>
      {dayjs(date).fromNow(true)}
    </Typography.Text>
  );
};

export default RelativeDate;
