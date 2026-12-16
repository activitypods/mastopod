import { Authenticated, Refine } from '@refinedev/core';
import { ErrorComponent, useNotificationProvider } from '@refinedev/antd';
import routerProvider, { CatchAllNavigate } from '@refinedev/react-router';
import { LoginPage } from '@activitypods/refine-antd';
import { BrowserRouter, Outlet, Route, Routes } from 'react-router';
import { App as AntdApp, ConfigProvider } from 'antd';
import enUS from 'antd/locale/en_US';
import frFR from 'antd/locale/fr_FR';
import { useTranslation } from 'react-i18next';

import '@refinedev/antd/dist/reset.css';
import './index.css';

import { authProvider, dataProvider } from './providers';
import { i18nProvider } from './i18n';
import { DEFAULT_POD_PROVIDER } from './config/env';
import theme from './theme';
import AppShell from './components/AppShell';
import HomePage from './pages/HomePage';
import RedirectPage from './pages/RedirectPage';
import MainPage from './pages/MainPage/MainPage';
import Inbox from './pages/MainPage/Inbox';
import Outbox from './pages/MainPage/Outbox';
import Followers from './pages/MainPage/Followers';
import Following from './pages/MainPage/Following';
import ActorPage from './pages/ActorPage/ActorPage';
import ActorPosts from './pages/ActorPage/Posts';
import ActorPostsAndReplies from './pages/ActorPage/PostsAndReplies';
import ActorFollowers from './pages/ActorPage/Followers';
import ActorFollowing from './pages/ActorPage/Following';
import ActivityPage from './pages/ActivityPage/ActivityPage';

const App = () => {
  const { i18n } = useTranslation();

  return (
    <BrowserRouter>
      <ConfigProvider locale={i18n.language === 'fr' ? frFR : enUS} theme={theme}>
        <AntdApp>
          <Refine
            authProvider={authProvider}
            dataProvider={dataProvider}
            routerProvider={routerProvider}
            i18nProvider={i18nProvider}
            notificationProvider={useNotificationProvider}
            options={{ disableTelemetry: true }}
          >
            <Routes>
              <Route path="/" element={<HomePage />} />
              {/* Also the redirect URI of the client ID */}
              <Route
                path="/login"
                element={<LoginPage defaultPodProvider={DEFAULT_POD_PROVIDER} redirect="/inbox" />}
              />

              <Route
                element={
                  <Authenticated key="authenticated-routes" fallback={<CatchAllNavigate to="/login" />}>
                    <AppShell>
                      <Outlet />
                    </AppShell>
                  </Authenticated>
                }
              >
                <Route path="/r" element={<RedirectPage />} />
                <Route element={<MainPage />}>
                  <Route path="/inbox" element={<Inbox />} />
                  <Route path="/outbox" element={<Outbox />} />
                  <Route path="/followers" element={<Followers />} />
                  <Route path="/following" element={<Following />} />
                </Route>
                <Route path="/activity/:activityUri" element={<ActivityPage />} />
                <Route path="/actor/:username" element={<ActorPage />}>
                  <Route index element={<ActorPosts />} />
                  <Route path="replies" element={<ActorPostsAndReplies />} />
                  <Route path="followers" element={<ActorFollowers />} />
                  <Route path="following" element={<ActorFollowing />} />
                </Route>
                <Route path="*" element={<ErrorComponent />} />
              </Route>
            </Routes>
          </Refine>
        </AntdApp>
      </ConfigProvider>
    </BrowserRouter>
  );
};

export default App;
