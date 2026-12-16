import { arrayOf, fetchJson, fetchWithSession, whenIdle, type AuthSession } from '@activitypods/refine-providers';

export type NotificationActivity = { type: string; object?: any; published?: string };

type Listener = { onActivity: (activity: NotificationActivity) => void; onReconnect?: () => void };

type Channel = {
  listeners: Set<Listener>;
  ready: Promise<void>;
  session: AuthSession;
  socket?: WebSocket;
  closed?: boolean;
  retryDelay: number;
  closeTimeout?: ReturnType<typeof setTimeout>;
};

const MAX_RETRY_DELAY = 60_000;
const CLOSE_DELAY = 5000;

const endpoints = new Map<string, Promise<string>>();
const channels = new Map<string, Channel>();

const discoverEndpoint = (origin: string) => {
  if (!endpoints.has(origin)) {
    const promise = fetchJson(`${origin}/.well-known/solid`).then(({ json }) => {
      const endpoint = arrayOf<string>(json['notify:subscription']).find(uri => uri.includes('WebSocketChannel2023'));
      if (!endpoint) throw new Error(`No WebSocket channel available on ${origin}`);
      return endpoint;
    });
    promise.catch(() => endpoints.delete(origin));
    endpoints.set(origin, promise);
  }
  return endpoints.get(origin)!;
};

const connect = async (key: string, topic: string, channel: Channel) => {
  await whenIdle();
  const endpoint = await discoverEndpoint(new URL(topic).origin);
  const { json } = await fetchWithSession(
    endpoint,
    {
      method: 'POST',
      body: JSON.stringify({
        '@context': { notify: 'http://www.w3.org/ns/solid/notifications#' },
        '@type': 'notify:WebSocketChannel2023',
        'notify:topic': topic
      })
    },
    channel.session
  );
  if (!json['notify:receiveFrom']) throw new Error(`Could not subscribe to ${topic}`);

  const socket = new WebSocket(json['notify:receiveFrom']);
  channel.socket = socket;

  socket.addEventListener('open', () => (channel.retryDelay = 1000));
  socket.addEventListener('message', event => {
    try {
      const activity = JSON.parse(event.data);
      channel.listeners.forEach(listener => listener.onActivity(activity));
    } catch {
      // Not an activity
    }
  });
  socket.addEventListener('close', () => {
    if (channel.closed || channels.get(key) !== channel) return;
    const delay = channel.retryDelay;
    channel.retryDelay = Math.min(delay * 2, MAX_RETRY_DELAY);
    setTimeout(() => {
      if (channel.closed) return;
      connect(key, topic, channel)
        .then(() => channel.listeners.forEach(listener => listener.onReconnect?.()))
        .catch(() => socket.dispatchEvent(new Event('close')));
    }, delay);
  });
};

/**
 * Listen to the activities sent by a WebSocketChannel2023 channel on a topic (e.g. a collection,
 * which sends Add and Remove). The listeners of a topic share a single channel.
 */
export const subscribeToTopic = async (
  topic: string,
  session: AuthSession,
  onActivity: Listener['onActivity'],
  onReconnect?: Listener['onReconnect']
) => {
  const key = `${session.webId}|${topic}`;
  let channel = channels.get(key);
  if (channel) {
    clearTimeout(channel.closeTimeout);
  } else {
    const newChannel: Channel = { listeners: new Set(), session, retryDelay: 1000, ready: Promise.resolve() };
    newChannel.ready = connect(key, topic, newChannel);
    newChannel.ready.catch(() => channels.get(key) === newChannel && channels.delete(key));
    channels.set(key, newChannel);
    channel = newChannel;
  }

  const listener: Listener = { onActivity, onReconnect };
  channel.listeners.add(listener);
  try {
    await channel.ready;
  } catch (e) {
    channel.listeners.delete(listener);
    throw e;
  }

  const current = channel;
  return () => {
    if (!current.listeners.delete(listener) || current.listeners.size > 0) return;
    current.closeTimeout = setTimeout(() => {
      if (current.listeners.size > 0 || channels.get(key) !== current) return;
      current.closed = true;
      channels.delete(key);
      // The Pod forgets the channel once its socket is closed
      current.socket?.close();
    }, CLOSE_DELAY);
  };
};
