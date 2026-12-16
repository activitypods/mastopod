import { useTranslate } from '@refinedev/core';
import { Card, Empty, List } from 'antd';

import ActorItem from './ActorItem';
import LoadMore from './LoadMore';
import useCollection from '../hooks/useCollection';
import { getId } from '../utils';

/** Followers or following of an actor */
const ActorList = ({ collection, unfollowButton = false }: { collection?: string; unfollowButton?: boolean }) => {
  const translate = useTranslate();
  const { items, totalItems, hasNextPage, fetchNextPage, isFetchingNextPage, isLoading } = useCollection(collection, {
    liveUpdates: true
  });

  return (
    <>
      <Card styles={{ body: { padding: '0 16px' } }}>
        <List
          dataSource={items}
          loading={isLoading}
          rowKey={item => getId(item)!}
          renderItem={item => <ActorItem actorUri={getId(item)!} unfollowButton={unfollowButton} />}
          locale={{
            emptyText: (
              <Empty
                image={Empty.PRESENTED_IMAGE_SIMPLE}
                description={translate(totalItems ? 'app.message.hidden_collection' : 'app.message.empty')}
              />
            )
          }}
        />
      </Card>
      {hasNextPage && <LoadMore fetchNextPage={fetchNextPage} isLoading={isFetchingNextPage} />}
    </>
  );
};

export default ActorList;
