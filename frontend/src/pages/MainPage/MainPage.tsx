import { useGetIdentity, useTranslate } from '@refinedev/core';
import { Grid } from 'antd';
import { Outlet } from 'react-router';

import SubBar from '../../components/SubBar';
import TwoColumns from '../../components/TwoColumns';
import ProfileCard from '../../components/cards/ProfileCard';
import FindUserCard from '../../components/cards/FindUserCard';
import useActor from '../../hooks/useActor';
import useCollection from '../../hooks/useCollection';
import type { Identity } from '../../types';

const count = (label: string, total?: number) => (total ? `${label} (${total})` : label);

/** Pages of the logged-in user */
const MainPage = () => {
  const translate = useTranslate();
  const screens = Grid.useBreakpoint();
  const { data: identity } = useGetIdentity<Identity>();
  const actor = useActor(identity?.id);
  const { totalItems: numFollowers } = useCollection('followers', { liveUpdates: true });
  const { totalItems: numFollowing } = useCollection('following', { liveUpdates: true });

  return (
    <>
      <SubBar
        tabs={[
          { path: '/inbox', label: translate('app.page.my_inbox') },
          { path: '/outbox', label: translate('app.page.my_outbox') },
          { path: '/followers', label: count(translate('app.page.followers'), numFollowers) },
          { path: '/following', label: count(translate('app.page.following'), numFollowing) }
        ]}
      />
      {!screens.md && (
        <div style={{ padding: '16px 16px 0' }}>
          <FindUserCard stripCard />
        </div>
      )}
      <TwoColumns
        sidebar={
          <>
            <ProfileCard actor={actor} />
            <div style={{ height: 24 }} />
            <FindUserCard />
          </>
        }
      >
        <Outlet />
      </TwoColumns>
    </>
  );
};

export default MainPage;
