import { useTranslate } from '@refinedev/core';
import { Result, Spin } from 'antd';
import { Outlet, useParams } from 'react-router';

import ActorContext from './ActorContext';
import Hero from './Hero';
import SubBar from '../../components/SubBar';
import TwoColumns from '../../components/TwoColumns';
import ProfileCard from '../../components/cards/ProfileCard';
import useActor from '../../hooks/useActor';
import useCollection from '../../hooks/useCollection';
import useWebfinger from '../../hooks/useWebfinger';
import { getId } from '../../utils';

const count = (label: string, total?: number) => (total ? `${label} (${total})` : label);

const ActorPage = () => {
  const translate = useTranslate();
  const { username } = useParams();
  const { data: actorUri, isLoading: isResolving } = useWebfinger(username);
  const actor = useActor(actorUri ?? undefined);
  const { totalItems: numFollowers } = useCollection(getId(actor.followers));
  const { totalItems: numFollowing } = useCollection(getId(actor.following));

  if (isResolving || actor.isLoading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', margin: 64 }}>
        <Spin size="large" />
      </div>
    );
  }

  if (!actorUri || !actor.id) return <Result status="404" subTitle={translate('app.message.actor_not_found')} />;

  const basePath = `/actor/${username}`;

  return (
    <ActorContext.Provider value={actor}>
      <Hero />
      <SubBar
        tabs={[
          { path: basePath, label: translate('app.page.posts') },
          { path: `${basePath}/replies`, label: translate('app.page.posts_and_replies') },
          { path: `${basePath}/followers`, label: count(translate('app.page.followers'), numFollowers) },
          { path: `${basePath}/following`, label: count(translate('app.page.following'), numFollowing) }
        ]}
      />
      <TwoColumns sidebar={<ProfileCard actor={actor} />}>
        <Outlet />
      </TwoColumns>
    </ActorContext.Provider>
  );
};

export default ActorPage;
