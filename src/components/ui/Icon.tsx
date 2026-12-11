import {
  Add,
  ArrowDown,
  ArrowDown2,
  ArrowLeft2,
  ArrowRight2,
  ArrowSwapHorizontal,
  ArrowUp,
  CloseCircle,
  Copy,
  Eye,
  EyeSlash,
  Home2,
  Lock1,
  MessageQuestion,
  Notification,
  Profile,
  ReceiptText,
  Scan,
  SearchNormal1,
  TickCircle,
  Warning2,
} from 'iconsax-react-native';
import { color as colorTokens, size as sizeTokens } from '@/theme';

const icons = {
  home: Home2,
  send: ArrowUp,
  request: ArrowDown,
  convert: ArrowSwapHorizontal,
  add: Add,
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
  help: MessageQuestion,
  lock: Lock1,
  biometrics: Scan,
  success: TickCircle,
  close: CloseCircle,
  warning: Warning2,
} as const;

export type IconName = keyof typeof icons;
export type IconVariant = 'Linear' | 'Bold';
export type IconProps = {
  name: IconName;
  size?: number;
  color?: string;
  variant?: IconVariant;
};

export const Icon = ({ name, size = sizeTokens.icon.md, color = colorTokens.text.primary, variant = 'Linear' }: IconProps) => {
  const IconComponent = icons[name];
  return <IconComponent size={size} color={color} variant={variant} accessible={false} />;
};
