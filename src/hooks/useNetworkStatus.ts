import { useNetworkState } from "expo-network";
import { toNetworkStatus, type NetworkStatus } from "@/lib/network";

export const useNetworkStatus = (): NetworkStatus => {
  const state = useNetworkState();
  return toNetworkStatus(state);
};
