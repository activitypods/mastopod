import ActivityList from '../../components/ActivityList';
import PostComposer from '../../components/composer/PostComposer';

const Inbox = () => (
  <>
    <PostComposer />
    <ActivityList collection="inbox" />
  </>
);

export default Inbox;
