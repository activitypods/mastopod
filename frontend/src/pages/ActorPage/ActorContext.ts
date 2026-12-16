import { createContext, useContext } from 'react';

import type { Actor } from '../../types';

const ActorContext = createContext<Actor>({ isLoggedUser: false, isLoading: true });

export const useActorContext = () => useContext(ActorContext);

export default ActorContext;
