import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { Layout, Typography } from 'antd';
import { BackgroundChecks } from '@activitypods/refine-antd';

import UserMenu from './UserMenu';
import { APP_NAME } from '../config/env';

const AppShell = ({ children }: { children: ReactNode }) => (
  <BackgroundChecks>
    <Layout style={{ minHeight: '100vh' }}>
      <div className="app-gradient">
        <div className="app-container" style={{ display: 'flex', alignItems: 'center', height: 64 }}>
          <Link to="/inbox" style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1 }}>
            <img src="/logo-transparent.png" alt="" style={{ width: 42 }} />
            <Typography.Title level={3} style={{ color: '#fff', margin: 0 }}>
              {APP_NAME}
            </Typography.Title>
          </Link>
          <UserMenu />
        </div>
      </div>
      {children}
    </Layout>
  </BackgroundChecks>
);

export default AppShell;
