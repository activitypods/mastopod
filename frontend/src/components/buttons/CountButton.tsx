import type { ReactNode } from 'react';
import { Button, Space, Tooltip, Typography } from 'antd';

/** Icon button followed by a counter */
const CountButton = ({
  title,
  icon,
  count,
  onClick,
  active = false
}: {
  title: string;
  icon: ReactNode;
  count?: number;
  onClick: () => void;
  active?: boolean;
}) => (
  <Space size={0}>
    <Tooltip title={title}>
      <Button
        type="text"
        shape="circle"
        aria-label={title}
        icon={icon}
        onClick={onClick}
        className={active ? 'app-active' : undefined}
      />
    </Tooltip>
    {!!count && <Typography.Text type="secondary">{count}</Typography.Text>}
  </Space>
);

export default CountButton;
