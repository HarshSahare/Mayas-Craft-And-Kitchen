export enum BroadCastEvents {
  REFRESHED_ACCESS_TOKEN = "REFRESHED_ACCESS_TOKEN",
  LOGIN = "LOGIN",
  LOGOUT = "LOGOUT",
}

type BroadCastEventDataTypes = {
  [BroadCastEvents.REFRESHED_ACCESS_TOKEN]: {
    type: BroadCastEvents.REFRESHED_ACCESS_TOKEN;
    accessToken: string;
    userId: string;
    role: string;
    createdAt: number;
  };
  [BroadCastEvents.LOGIN]: {
    type: BroadCastEvents.LOGIN;
    accessToken: string;
    role: string;
    userId: string;
    createdAt: number;
  };
  [BroadCastEvents.LOGOUT]: {
    type: BroadCastEvents.LOGOUT;
    createdAt: number;
  };
};

const BroadCastChannel = new BroadcastChannel("mayasCraft&Kitchen");
const listeners = new Map<BroadCastEvents, (event: MessageEvent) => void>();

export const BroadCastService = {
  sendMessage<E extends BroadCastEvents>(
    event: E,
    data: Omit<BroadCastEventDataTypes[E], "type" | "createdAt">,
  ) {
    const channel = BroadCastChannel;
    channel.postMessage({ ...data, type: event, createdAt: Date.now() });
  },

  addListener<E extends BroadCastEvents>(
    currentEvent: E,
    listener: (data: BroadCastEventDataTypes[E]) => void,
  ) {
    if (listeners.has(currentEvent)) {
      return;
    }
    const channel = BroadCastChannel;

    const handler = (event: MessageEvent) => {
      if (event.data.type === currentEvent) {
        listener(event.data);
      }
    };
    channel.addEventListener("message", handler);
    listeners.set(currentEvent, handler);
  },

  removeListener<E extends BroadCastEvents>(event: E) {
    const handler = listeners.get(event);
    if (handler) {
      BroadCastChannel.removeEventListener("message", handler);
      listeners.delete(event);
    }
  },
};
