import { useGetIdentity, useLogout, useTranslate } from '@refinedev/core';
import { Avatar, Dropdown } from 'antd';
import {
  AppstoreOutlined,
  DatabaseOutlined,
  LogoutOutlined,
  SettingOutlined,
  TeamOutlined,
  UserOutlined
} from '@ant-design/icons';

import useNodeinfo from '../hooks/useNodeinfo';
import { urlJoin } from '../utils';
import type { Identity } from '../types';

/** Links to the pages of the Pod provider, and logout */
const UserMenu = () => {
  const translate = useTranslate();
  const { data: identity } = useGetIdentity<Identity>();
  const { mutate: logout } = useLogout();
  const { data: nodeinfo } = useNodeinfo(identity?.id ? new URL(identity.id).host : undefined);

  if (!identity?.id) return null;

  const frontendUrl = nodeinfo?.metadata?.frontend_url;
  const link = (path: string, label: string) => (
    <a href={urlJoin(frontendUrl!, path)} target="_blank" rel="noopener noreferrer">
      {translate(label)}
    </a>
  );

  return (
    <Dropdown
      trigger={['click']}
      menu={{
        items: [
          ...(frontendUrl
            ? [
                { key: 'network', label: link('network', 'menu.network'), icon: <TeamOutlined /> },
                { key: 'apps', label: link('apps', 'menu.apps'), icon: <AppstoreOutlined /> },
                { key: 'data', label: link('data', 'menu.data'), icon: <DatabaseOutlined /> },
                { key: 'settings', label: link('settings', 'menu.settings'), icon: <SettingOutlined /> }
              ]
            : []),
          { key: 'logout', label: translate('menu.logout'), icon: <LogoutOutlined />, onClick: () => logout() }
        ]
      }}
    >
      <Avatar
        src={identity.avatar}
        icon={!identity.avatar && <UserOutlined />}
        style={{ cursor: 'pointer', border: '1px solid rgba(255,255,255,0.6)' }}
      />
    </Dropdown>
  );
};

export default UserMenu;
