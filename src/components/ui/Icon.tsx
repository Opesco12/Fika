import { color as colorTokens, size as sizeTokens } from "@/theme";
import {
  Add,
  ArrowDown,
  ArrowDown2,
  ArrowLeft2,
  ArrowRight2,
  ArrowSwapHorizontal,
  ArrowSwapVertical,
  ArrowUp,
  Card,
  Clock,
  CloseCircle,
  Copy,
  DirectboxReceive,
  Eye,
  EyeSlash,
  Home2,
  InfoCircle,
  Lock1,
  MoneyChange,
  MessageQuestion,
  Notification,
  Profile,
  ReceiptText,
  Scan,
  SearchNormal1,
  Send2,
  Share,
  TickCircle,
  WalletAdd1,
  Warning2,
} from "iconsax-react-native";
import Svg, { Path } from "react-native-svg";

const icons = {
  home: Home2,
  send: ArrowUp,
  request: ArrowDown,
  convert: ArrowSwapHorizontal,
  swapVertical: ArrowSwapVertical,
  add: Add,
  // Home quick actions
  sendMoney: Send2,
  addMoney: WalletAdd1,
  convertMoney: MoneyChange,
  requestMoney: DirectboxReceive,
  activity: ReceiptText,
  profile: Profile,
  notification: Notification,
  show: Eye,
  hide: EyeSlash,
  search: SearchNormal1,
  back: ArrowLeft2,
  chevronRight: ArrowRight2,
  chevronDown: ArrowDown2,
  copy: Copy,
  share: Share,
  card: Card,
  clock: Clock,
  info: InfoCircle,
  help: MessageQuestion,
  lock: Lock1,
  biometrics: Scan,
  success: TickCircle,
  close: CloseCircle,
  warning: Warning2,
} as const;

export type IconName = keyof typeof icons | "backspace" | "wifiOff";
export type IconVariant = "Linear" | "Bold";
export type IconProps = {
  name: IconName;
  size?: number;
  color?: string;
  variant?: IconVariant;
};

export const Icon = ({
  name,
  size = sizeTokens.icon.md,
  color = colorTokens.text.primary,
  variant = "Linear",
}: IconProps) => {
  if (name === "backspace") {
    return (
      <Svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        accessible={false}
      >
        <Path
          d="M21 5H9l-6 7 6 7h12z"
          fill="none"
          stroke={color}
          strokeWidth={1.8}
          strokeLinejoin="round"
        />
        <Path
          d="m12 10 4 4m0-4-4 4"
          fill="none"
          stroke={color}
          strokeWidth={1.8}
          strokeLinecap="round"
        />
      </Svg>
    );
  }

  if (name === "wifiOff") {
    return (
      <Svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        accessible={false}
      >
        <Path
          d="M2 8.5a15 15 0 0 1 20 0"
          fill="none"
          stroke={color}
          strokeWidth={1.8}
          strokeLinecap="round"
        />
        <Path
          d="M5.5 12a10 10 0 0 1 13 0"
          fill="none"
          stroke={color}
          strokeWidth={1.8}
          strokeLinecap="round"
        />
        <Path
          d="M9 15.5a5 5 0 0 1 6 0"
          fill="none"
          stroke={color}
          strokeWidth={1.8}
          strokeLinecap="round"
        />
        <Path
          d="M3 3l18 18"
          fill="none"
          stroke={color}
          strokeWidth={1.8}
          strokeLinecap="round"
        />
      </Svg>
    );
  }

  const IconComponent = icons[name];
  return (
    <IconComponent
      size={size}
      color={color}
      variant={variant}
      accessible={false}
    />
  );
};
