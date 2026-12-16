import { Spin } from 'antd';
import { useParams } from 'react-router';

import ActivityBlock from '../../components/blocks/ActivityBlock';
import ActivityList from '../../components/ActivityList';
import PostComposer from '../../components/composer/PostComposer';
import TwoColumns from '../../components/TwoColumns';
import ProfileCard from '../../components/cards/ProfileCard';
import useActor from '../../hooks/useActor';
import useResource from '../../hooks/useResource';
import { getId } from '../../utils';

/** A post (or its Create activity), with the post it replies to and its replies */
const ActivityPage = () => {
  const { activityUri } = useParams();
  const { data: activity, isLoading } = useResource(activityUri);
  const objectValue = activity?.object;
  const { data: fetchedObject } = useResource(getId(objectValue));
  const object = fetchedObject ?? (typeof objectValue === 'object' ? objectValue : activity);
  const actorUri = getId(activity?.actor) || getId(activity?.attributedTo);
  const actor = useActor(activity?.actor || activity?.attributedTo);

  if (!activity) {
    return isLoading ? (
      <div style={{ display: 'flex', justifyContent: 'center', margin: 64 }}>
        <Spin size="large" />
      </div>
    ) : null;
  }

  return (
    <TwoColumns sidebar={<ProfileCard actor={actor} />}>
      {object?.inReplyTo && <ReplyTo uri={getId(object.inReplyTo)!} />}
      <ActivityBlock activity={activity} clickOnContent={false} />
      <PostComposer inReplyTo={getId(object) || activity.id} mention={actorUri} />
      <ActivityList collection={getId(object?.replies) || getId(activity.replies)} />
    </TwoColumns>
  );
};

const ReplyTo = ({ uri }: { uri: string }) => {
  const { data } = useResource(uri);
  return data ? <ActivityBlock activity={data} /> : null;
};

export default ActivityPage;
