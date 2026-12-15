import type { NetworkState } from "expo-network";

export type NetworkStatus = {
  isOnline: boolean;
  isOffline: boolean;
  isReady: boolean;
  type: NetworkState["type"];
};

export const isNetworkStateReady = (state: NetworkState): boolean =>
  state.isConnected !== undefined ||
  state.isInternetReachable !== undefined ||
  state.type !== undefined;

export const isNetworkOffline = (state: NetworkState): boolean => {
  if (state.isConnected === false) return true;
  if (state.isInternetReachable === false) return true;
  if (state.type === "NONE") return true;
  return false;
};

export const toNetworkStatus = (state: NetworkState): NetworkStatus => {
  const isOffline = isNetworkOffline(state);
  return {
    isOnline: !isOffline,
    isOffline,
    isReady: isNetworkStateReady(state),
    type: state.type,
  };
};
