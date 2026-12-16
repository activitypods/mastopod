import ActivityList from '../../components/ActivityList';
import PostComposer from '../../components/composer/PostComposer';

const Outbox = () => (
  <>
    <PostComposer />
    <ActivityList collection="outbox" />
  </>
);

export default Outbox;
