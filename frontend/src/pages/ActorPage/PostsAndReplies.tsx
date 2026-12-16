import ActivityList from '../../components/ActivityList';
import { useActorContext } from './ActorContext';
import { getId } from '../../utils';

const PostsAndReplies = () => {
  const actor = useActorContext();
  return <ActivityList collection={getId(actor.outbox)} />;
};

export default PostsAndReplies;
