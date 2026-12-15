import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';

export type CopyToClipboard = {
  /** True for `resetMs` after a successful copy, so the UI can show a check. */
  copied: boolean;
  /** Copies `value`, then confirms with a haptic and a screen-reader announcement. Resolves false if copying failed. */
  copy: (value: string, announcement: string) => Promise<boolean>;
};

export const useCopyToClipboard = (resetMs = 2000): CopyToClipboard => {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async (value: string, announcement: string): Promise<boolean> => {
    try {
      await Clipboard.setStringAsync(value);
    } catch {
      return false;
    }
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
    AccessibilityInfo.announceForAccessibility(announcement);
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), resetMs);
    return true;
  };

  return { copied, copy };
};
