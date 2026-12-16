import Note from './Note';
import Article from './Article';
import Video from './Video';
import Event from './Event';
import { hasType } from '../../utils/activities';

export type BlockProps = { object: any; activity?: any; objectUri: string; link?: string };

const COMPONENTS = { Note, Article, Video, Event };

export const getComponent = (object: any) => Object.entries(COMPONENTS).find(([type]) => hasType(object, type))?.[1];

/** A post, displayed according to its type */
const ObjectBlock = ({
  object,
  activity,
  clickOnContent = true
}: {
  object: any;
  activity?: any;
  clickOnContent?: boolean;
}) => {
  const Component = getComponent(object);
  if (!Component) return null;
  const objectUri = object.current || object.id;
  const link = clickOnContent ? `/activity/${encodeURIComponent(activity?.id || objectUri)}` : undefined;
  return <Component object={object} activity={activity} objectUri={objectUri} link={link} />;
};

export default ObjectBlock;
