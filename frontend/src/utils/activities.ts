import { arrayOf } from './index';

export const ACTIVITY_TYPES = {
  ANNOUNCE: 'Announce',
  CREATE: 'Create',
  FOLLOW: 'Follow',
  LIKE: 'Like',
  UNDO: 'Undo'
};

export const OBJECT_TYPES = {
  NOTE: 'Note',
  ARTICLE: 'Article',
  VIDEO: 'Video',
  EVENT: 'Event'
};

const DISPLAYABLE_TYPES = ['Note', 'Article', 'Image', 'Video', 'Document', 'Event', 'Announce', 'Create', 'Audio'];

/** Activities (with an actor) are only shown if they are of a displayable type. Other objects are kept. */
export const isDisplayable = (item: any) =>
  typeof item === 'string' || !item?.actor || arrayOf(item.type).some(type => DISPLAYABLE_TYPES.includes(type));

export const hasType = (item: any, type: string) => arrayOf(item?.type).some(t => t === type || t === `as:${type}`);
