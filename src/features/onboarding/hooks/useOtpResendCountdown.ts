import { useEffect, useState } from "react";
import { AppState } from "react-native";

export const useOtpResendCountdown = (resendAvailableAt?: number) => {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (resendAvailableAt === undefined) return undefined;

    const updateNow = () => setNow(Date.now());
    const timer = setInterval(updateNow, 1000);
    const appStateSubscription = AppState.addEventListener("change", (state) => {
      if (state === "active") updateNow();
    });

    updateNow();
    return () => {
      clearInterval(timer);
      appStateSubscription.remove();
    };
  }, [resendAvailableAt]);

  const secondsLeft = resendAvailableAt === undefined
    ? 0
    : Math.max(0, Math.ceil((resendAvailableAt - now) / 1000));

  return {
    secondsLeft,
    isReady: secondsLeft === 0,
  };
};
