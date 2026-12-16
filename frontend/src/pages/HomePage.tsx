import { useGetIdentity, useTranslate, useSetLocale, useGetLocale } from '@refinedev/core';
import { Alert, Button, Select, Space, Typography } from 'antd';
import { Link, Navigate } from 'react-router';

import { APP_NAME, ISSUES_URL, ORGANIZATION_NAME, ORGANIZATION_URL } from '../config/env';
import { LOCALES } from '../i18n';
import type { Identity } from '../types';

const HomePage = () => {
  const translate = useTranslate();
  const setLocale = useSetLocale();
  const locale = useGetLocale()();
  const { data: identity, isLoading } = useGetIdentity<Identity>();

  if (isLoading) return null;
  if (identity?.id) return <Navigate to="/inbox" replace />;

  return (
    <div
      className="app-gradient"
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
        textAlign: 'center'
      }}
    >
      <Select
        value={locale}
        onChange={setLocale}
        options={LOCALES.map(({ locale, name }) => ({ value: locale, label: name }))}
        variant="borderless"
        style={{ position: 'absolute', top: 8, right: 8 }}
      />
      <img src="/logo-transparent.png" alt="" style={{ width: 150 }} />
      <Typography.Title style={{ color: '#fff', margin: 0 }}>{APP_NAME}</Typography.Title>
      <Typography.Paragraph italic style={{ color: '#fff', maxWidth: 250, paddingTop: 12 }}>
        {translate('app.description')}
      </Typography.Paragraph>
      {ORGANIZATION_NAME && (
        <a
          href={ORGANIZATION_URL}
          target="_blank"
          rel="noopener noreferrer"
          style={{ color: '#fff', textDecoration: 'underline' }}
        >
          {translate('app.backed_by_organization', { organizationName: ORGANIZATION_NAME })}
        </a>
      )}
      <Space style={{ padding: '24px 0' }}>
        <Link to="/login?signup">
          <Button type="primary">{translate('app.action.signup')}</Button>
        </Link>
        <Link to="/login">
          <Button type="primary">{translate('app.action.login')}</Button>
        </Link>
      </Space>
      <Alert
        type="warning"
        showIcon
        style={{ maxWidth: 350, textAlign: 'left' }}
        message={
          <>
            {translate('app.message.early_dev_warning')}{' '}
            <a href={ISSUES_URL} target="_blank" rel="noopener noreferrer">
              GitHub
            </a>
          </>
        }
      />
    </div>
  );
};

export default HomePage;
