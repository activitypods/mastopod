import ActivityList from '../../components/ActivityList';
import { useActorContext } from './ActorContext';
import { getId } from '../../utils';

const Posts = () => {
  const actor = useActorContext();
  return <ActivityList collection={getId(actor.outbox)} showReplies={false} />;
};

export default Posts;
