import { useGetIdentity, useTranslate } from '@refinedev/core';
import { Button, Dropdown } from 'antd';
import { DownOutlined } from '@ant-design/icons';

import useOpenExternalApp from '../../hooks/useOpenExternalApp';
import type { Identity } from '../../types';

/** The profiles are edited on the Pod provider */
const EditProfileButton = () => {
  const translate = useTranslate();
  const openExternalApp = useOpenExternalApp();
  const { data: identity } = useGetIdentity<Identity>();

  const open = (type: string, uri?: string) => {
    const url = openExternalApp(type, uri, 'edit');
    if (url) window.location.href = url;
  };

  return (
    <Dropdown
      trigger={['click']}
      menu={{
        items: [
          {
            key: 'private',
            label: translate('app.action.edit_private_profile'),
            onClick: () => open('as:Profile', identity?.profileData?.id)
          },
          {
            key: 'public',
            label: translate('app.action.edit_public_profile'),
            onClick: () => open('as:Person', identity?.id)
          }
        ]
      }}
    >
      <Button type="primary">
        {translate('app.action.edit_profile')} <DownOutlined />
      </Button>
    </Dropdown>
  );
};

export default EditProfileButton;
