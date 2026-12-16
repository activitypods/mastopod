import ActorList from '../../components/ActorList';
import { useActorContext } from './ActorContext';
import { getId } from '../../utils';

const Followers = () => {
  const actor = useActorContext();
  return <ActorList collection={getId(actor.followers)} />;
};

export default Followers;
