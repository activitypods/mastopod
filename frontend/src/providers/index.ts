import { authProvider as apAuthProvider, dataProvider as apDataProvider } from '@activitypods/refine-providers';
import { CLIENT_ID, SHAPE_REPOSITORY_URL } from '../config/env';
import { JSON_CONTEXT } from '../config/jsonld';

export const authProvider = apAuthProvider({
  clientId: CLIENT_ID,
  // BackgroundChecks already polls the app status
  appStatusCheckInterval: false
});

export const dataProvider = apDataProvider({
  authProvider,
  jsonContext: JSON_CONTEXT,
  resources: {
    note: { shapeTreeUri: `${SHAPE_REPOSITORY_URL}shapetrees/as/Note` },
    profile: { shapeTreeUri: `${SHAPE_REPOSITORY_URL}shapetrees/as/Profile` }
  }
});
