export type { Identity } from '@activitypods/refine-providers';

export type Actor = {
  uri?: string;
  name?: string;
  image?: string;
  username?: string;
  isLoggedUser: boolean;
  isLoading: boolean;
  [key: string]: any;
};
