import { Card } from 'antd';

import BoostBanner from './BoostBanner';
import ObjectBlock, { getComponent } from './ObjectBlock';
import useResource from '../../hooks/useResource';
import { getId } from '../../utils';
import { ACTIVITY_TYPES, hasType } from '../../utils/activities';

type Props = { activity: any; showReplies?: boolean; clickOnContent?: boolean };

/** The object of an activity. It is fetched again, to get its latest version. */
const useObject = (value: any) => {
  // Outboxes keep a copy of the object, which links to it with `current`
  const { data, isLoading } = useResource(getId(value?.current) || getId(value));
  return { object: data ?? (typeof value === 'object' ? value : undefined), isLoading };
};

const Create = ({ activity, showReplies = true, clickOnContent = true }: Props) => {
  const { object, isLoading } = useObject(activity.object);

  if (!object) return isLoading ? <Card loading style={{ marginBottom: 24 }} /> : null;
  if (!showReplies && object.inReplyTo) return null;
  if (!getComponent(object)) return null;

  return (
    <Card style={{ marginBottom: 24 }}>
      <ObjectBlock object={object} activity={activity.id ? activity : undefined} clickOnContent={clickOnContent} />
    </Card>
  );
};

const Announce = ({ activity }: Props) => {
  const { object: boosted, isLoading } = useObject(activity.object);
  // A boosted Create activity is displayed through its object
  const isCreate = hasType(boosted, ACTIVITY_TYPES.CREATE);
  const { object: innerObject } = useObject(isCreate ? boosted.object : undefined);
  const object = isCreate ? innerObject : boosted;

  // E.g. a resource this app has no access to
  if (!object) return isLoading ? <Card loading style={{ marginBottom: 24 }} /> : null;
  if (!getComponent(object)) return null;

  return (
    <Card style={{ marginBottom: 24 }}>
      <BoostBanner activity={activity} />
      <ObjectBlock object={object} activity={isCreate ? boosted : activity} />
    </Card>
  );
};

const ActivityBlock = ({ activity, showReplies = true, clickOnContent = true }: Props) => {
  if (hasType(activity, ACTIVITY_TYPES.ANNOUNCE)) return <Announce activity={activity} />;
  if (hasType(activity, ACTIVITY_TYPES.CREATE))
    return <Create activity={activity} showReplies={showReplies} clickOnContent={clickOnContent} />;
  if (getComponent(activity))
    return <Create activity={{ object: activity }} showReplies={showReplies} clickOnContent={clickOnContent} />;
  return null;
};

export default ActivityBlock;
