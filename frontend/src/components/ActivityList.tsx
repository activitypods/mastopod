import { useTranslate } from '@refinedev/core';
import { Empty, Spin } from 'antd';

import ActivityBlock from './blocks/ActivityBlock';
import LoadMore from './LoadMore';
import useCollection from '../hooks/useCollection';
import { getId } from '../utils';
import { isDisplayable } from '../utils/activities';

type Props = { collection?: string; showReplies?: boolean; liveUpdates?: boolean };

/** Activities of a collection (inbox, outbox, replies...) */
const ActivityList = ({ collection, showReplies = true, liveUpdates = true }: Props) => {
  const translate = useTranslate();
  const { items, hasNextPage, fetchNextPage, isFetchingNextPage, isLoading } = useCollection(collection, {
    liveUpdates,
    dereferenceItems: true,
    filter: isDisplayable
  });

  return (
    <>
      {items.map(activity => (
        <ActivityBlock key={getId(activity)} activity={activity} showReplies={showReplies} />
      ))}
      {items.length === 0 &&
        (isLoading ? (
          <div style={{ display: 'flex', justifyContent: 'center', margin: 32 }}>
            <Spin />
          </div>
        ) : (
          <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={translate('app.message.empty')} />
        ))}
      {hasNextPage && <LoadMore fetchNextPage={fetchNextPage} isLoading={isFetchingNextPage} />}
    </>
  );
};

export default ActivityList;
