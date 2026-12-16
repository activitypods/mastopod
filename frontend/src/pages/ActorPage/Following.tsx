import ActorList from '../../components/ActorList';
import { useActorContext } from './ActorContext';
import { getId } from '../../utils';

const Following = () => {
  const actor = useActorContext();
  return <ActorList collection={getId(actor.following)} />;
};

export default Following;
