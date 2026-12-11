# Fika — Component & code conventions

## 1. The rules

1. **Functional components only**, written as **ES6 arrow functions**. No class components, no `function` declarations for components.
2. **Named exports.** `export const Button = …`. The only default exports allowed are Expo Router route files (the router requires them).
3. **One component per file.** File name = component name, PascalCase: `Button.tsx`, `RateLockPill.tsx`.
4. **Props are a `type`, named `<Component>Props`**, destructured in the parameter list with defaults there.
5. **Styles at the bottom** in `StyleSheet.create`, built only from tokens. Inline style objects only for values that change at runtime.
6. **Hooks first, then derived values, then handlers, then early returns, then JSX.**
7. **No business logic in UI primitives.** They render props and call callbacks.
8. **TypeScript strict, no `any`.** Use `unknown` + narrowing if you must.
9. Hooks are `useSomething.ts` (camelCase), utils are `camelCase.ts`, types live next to their feature in `types.ts`.
10. Don't add `React.memo`/`useCallback`/`useMemo` by reflex — only for measured re-render problems or values passed to memoised children/lists.

## 2. Component template

```tsx
// src/components/ui/Button.tsx
import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';
import { color, radius, size, space, text } from '@/theme';

type ButtonVariant = 'primary' | 'accent' | 'secondary' | 'ghost';

export type ButtonProps = {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  loading?: boolean;
  disabled?: boolean;
  accessibilityHint?: string;
};

export const Button = ({
  label,
  onPress,
  variant = 'primary',
  loading = false,
  disabled = false,
  accessibilityHint,
}: ButtonProps) => {
  const isInactive = disabled || loading;
  const variantStyle = variantStyles[variant];

  return (
    <Pressable
      onPress={onPress}
      disabled={isInactive}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: isInactive, busy: loading }}
      style={({ pressed }) => [styles.base, variantStyle.container, pressed && styles.pressed, isInactive && styles.inactive]}
    >
      {loading ? (
        <ActivityIndicator color={variantStyle.label.color} />
      ) : (
        <Text style={[text.button, variantStyle.label]}>{label}</Text>
      )}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  base: {
    height: size.buttonLg,
    borderRadius: radius.default,
    paddingHorizontal: space.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.85 },
  inactive: { opacity: 0.5 },
});

const variantStyles = {
  primary: StyleSheet.create({
    container: { backgroundColor: color.button.primaryBg },
    label: { color: color.button.primaryFg },
  }),
  accent: StyleSheet.create({
    container: { backgroundColor: color.button.accentBg },
    label: { color: color.button.accentFg },
  }),
  secondary: StyleSheet.create({
    container: { backgroundColor: color.button.secondaryBg, borderWidth: 1, borderColor: color.button.secondaryBorder },
    label: { color: color.button.secondaryFg },
  }),
  ghost: StyleSheet.create({
    container: { backgroundColor: 'transparent' },
    label: { color: color.text.primary },
  }),
} as const;
```

## 3. Hook template (logic lives here, not in screens)

```ts
// src/features/send/hooks/useRateLock.ts
import { useEffect, useState } from 'react';
import { motion } from '@/theme';

type RateLock = {
  secondsLeft: number;
  progress: number; // 1 → 0
  isExpired: boolean;
};

export const useRateLock = (expiresAt: number | undefined): RateLock => {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!expiresAt) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [expiresAt]);

  // Derived from the absolute expiry time, so it stays correct after backgrounding.
  const secondsLeft = expiresAt ? Math.max(0, Math.ceil((expiresAt - now) / 1000)) : 0;

  return {
    secondsLeft,
    progress: secondsLeft / motion.rateLockSeconds,
    isExpired: secondsLeft === 0,
  };
};
```

## 4. Screen template (composition only)

```tsx
// src/features/send/screens/SendAmountScreen.tsx
import { useRouter } from 'expo-router';
import { Screen, Button } from '@/components/ui';
import { AmountCard, FeeBreakdown, RateLockPill, RecipientSummary } from '../components';
import { useQuoteQuery } from '../api/useQuoteQuery';
import { useRateLock } from '../hooks/useRateLock';
import { useSendDraftStore } from '../store/useSendDraftStore';

export const SendAmountScreen = () => {
  const router = useRouter();
  const draft = useSendDraftStore((s) => s.draft);
  const quote = useQuoteQuery(draft);
  const lock = useRateLock(quote.data?.expiresAt);

  const handleContinue = () => router.push('/send/review');

  return (
    <Screen title="Send money" onBack={router.back}>
      <RecipientSummary recipient={draft.recipient} onChange={() => router.push('/send/recipients')} />
      <AmountCard draft={draft} quote={quote.data} />
      <RateLockPill rate={quote.data?.rate} secondsLeft={lock.secondsLeft} progress={lock.progress} />
      <FeeBreakdown quote={quote.data} />
      <Button label="Continue" onPress={handleContinue} disabled={!quote.data || lock.isExpired} />
    </Screen>
  );
};
```

```tsx
// src/app/send/amount.tsx — route file: the ONLY place with a default export
import { SendAmountScreen } from '@/features/send';
export default SendAmountScreen;
```

## 5. Forms: Formik + Yup

- Every form uses **Formik**. Validation is a **Yup** schema in `features/<feature>/schemas/`, never inline in the screen.
- Form values type comes from the schema: `Yup.InferType<typeof schema>`. Don't write the type twice.
- Inputs read and write Formik state through `FormTextField` (uses `useField`), so screens don't wire `value`/`onChange` by hand.
- Show an error only after the field is touched or the form was submitted. Messages are plain: "Enter your phone number", not "phone is a required field".
- Submit calls a feature mutation hook (`useSignUpMutation`); Formik only owns field state.
- Money inputs keep the typed **string** in Formik and convert to minor units with `lib/money/parse` in `onSubmit` (see `MONEY.md`).

```ts
// src/features/onboarding/schemas/signUpSchema.ts
import * as Yup from 'yup';

// Nigerian mobile numbers: 10 digits after +234, e.g. 803 123 4567
const NG_MOBILE = /^[789][01]\d{8}$/;

export const signUpSchema = Yup.object({
  country: Yup.string().oneOf(['NG']).required(),
  phone: Yup.string()
    .required('Enter your phone number')
    .transform((value: string) => value.replace(/\s+/g, ''))
    .matches(NG_MOBILE, 'That number doesn’t look right'),
});

export type SignUpValues = Yup.InferType<typeof signUpSchema>;
```

```tsx
// src/components/ui/FormTextField.tsx
import { useField, useFormikContext } from 'formik';
import { TextField, type TextFieldProps } from './TextField';

export type FormTextFieldProps = Omit<TextFieldProps, 'value' | 'onChangeText' | 'onBlur' | 'error'> & {
  name: string;
};

export const FormTextField = ({ name, ...rest }: FormTextFieldProps) => {
  const [field, meta, helpers] = useField<string>(name);
  const { submitCount } = useFormikContext();
  const showError = (meta.touched || submitCount > 0) && meta.error;

  return (
    <TextField
      {...rest}
      value={field.value}
      onChangeText={helpers.setValue}
      onBlur={() => helpers.setTouched(true)}
      error={showError ? meta.error : undefined}
    />
  );
};
```

```tsx
// src/features/onboarding/screens/SignUpScreen.tsx
import { Formik } from 'formik';
import { useRouter } from 'expo-router';
import { Button, FormTextField, Screen } from '@/components/ui';
import { signUpSchema, type SignUpValues } from '../schemas/signUpSchema';
import { useSignUpMutation } from '../api/useSignUpMutation';

const initialValues: SignUpValues = { country: 'NG', phone: '' };

export const SignUpScreen = () => {
  const router = useRouter();
  const signUp = useSignUpMutation();

  const handleSubmit = async (values: SignUpValues) => {
    await signUp.mutateAsync(values);
    router.push('/(onboarding)/verify');
  };

  return (
    <Formik initialValues={initialValues} validationSchema={signUpSchema} onSubmit={handleSubmit}>
      {({ handleSubmit: submit, isSubmitting }) => (
        <Screen
          title="Create your account"
          footer={<Button label="Send code" onPress={() => submit()} loading={isSubmitting} />}
        >
          <FormTextField name="phone" label="Phone number" keyboardType="phone-pad" autoComplete="tel" />
        </Screen>
      )}
    </Formik>
  );
};
```

## 6. Icons: Iconsax

- Install: `npx expo install react-native-svg` then `npm i iconsax-react-native`.
- **Only `components/ui/Icon.tsx` imports from `iconsax-react-native`.** Everything else uses `<Icon name="send" />`. Swapping or updating the icon set then touches one file.
- Icons are registered by **semantic name** (`send`, `back`, `copy`), not by Iconsax name, so screens describe intent.
- Defaults: variant `Linear`, size `size.icon.md` (20), colour `color.text.primary`. Active tab and selected states use `Bold`.
- Icons inside a pressable are decorative; the pressable carries the `accessibilityLabel`.

```tsx
// src/components/ui/Icon.tsx
import {
  Add, ArrowDown, ArrowDown2, ArrowLeft2, ArrowRight2, ArrowSwapHorizontal, ArrowUp,
  CloseCircle, Copy, Eye, EyeSlash, Home2, Lock1, MessageQuestion, Notification,
  Profile, ReceiptText, Scan, SearchNormal1, TickCircle,
} from 'iconsax-react-native';
import { color as colorTokens, size as sizeTokens } from '@/theme';

// Semantic name → Iconsax component. Add new icons here only.
// (Check each Iconsax name exists in the installed version before adding.)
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
} as const;

export type IconName = keyof typeof icons;
export type IconVariant = 'Linear' | 'Bold';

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
  variant = 'Linear',
}: IconProps) => {
  const IconComponent = icons[name];
  return <IconComponent size={size} color={color} variant={variant} />;
};
```

## 7. UI primitive inventory (`src/components/ui`)

Build these once; features compose them.

| Component | Key props | Notes |
|---|---|---|
| `Screen` | `title?`, `onBack?`, `right?`, `footer?`, `scroll?` | Safe areas, 20px padding, pinned footer CTA |
| `Button` | `label`, `variant`, `loading`, `disabled` | primary (navy), accent (amber, dark screens), secondary, ghost |
| `IconButton` | `icon`, `accessibilityLabel`, `onPress` | 44×44, radius 12, white + border |
| `Card` | `children`, `padding?` | White, 1px border, radius 12 |
| `ListRow` | `leading`, `title`, `subtitle`, `trailing`, `onPress?` | ≥ 60 high |
| `Avatar` | `initials`, `tone?` | 44 round, muted fill |
| `StatusChip` | `status: 'pending' \| 'success' \| 'neutral' \| 'danger'`, `label` | radius 8, optional pulsing dot |
| `AmountText` | `money: Money`, `size`, `muteDecimals?` | Space Grotesk, tabular nums, uses `formatMoney` |
| `CurrencyPill` | `code`, `onPress?` | Country-code badge + code + chevron |
| `Icon` | `name`, `size?`, `color?`, `variant?` | Wraps Iconsax; the only place `iconsax-react-native` is imported |
| `TextField` | `label`, `value`, `onChangeText`, `onBlur`, `error?` | Plain controlled input, 56 high, focus = 2px navy |
| `FormTextField` | `name`, `label`, plus `TextField` props | Reads/writes Formik state via `useField(name)` |
| `OtpInput` | `length`, `value`, `onChange`, `error?` | 6 cells over one hidden native input; supports SMS autofill and paste |
| `PinDots` + `PinPad` | `length`, `value`, `onDigit`, `onDelete`, `leftKey?` | Accessible count and error state; light/dark keypad, haptics, 64 (screen) / 56 (sheet) keys |
| `Switch` | `value`, `onValueChange`, `label` | `accessibilityRole="switch"` |
| `FilterChips` | `options`, `value`, `onChange` | Selected = navy fill |
| `Sheet` | `visible`, `onClose`, `children` | Uses `@gorhom/bottom-sheet` `BottomSheetModal`; overlay `color.bg.overlay`, top radius 12, pan-down and backdrop dismissal |
| `ProgressBar` | `progress` | 6 high, amber fill |
| `Timeline` | `steps: { label, meta?, time?, state }[]` | done / current / pending markers |
| `TabBar` | from Expo Router tabs | 84 high, active = navy semibold |
| `Skeleton`, `EmptyState`, `ErrorState` | — | Required states for every screen |

Feature-level components (live in `features/*/components`): `BalanceCard`, `QuickActions`, `RatesCard`, `RecipientSummary`, `AmountCard`, `RateLockPill`, `FeeBreakdown`, `ConfirmSheet`, `RouteLine`, `Globe`.

## 8. Do / Don't

| Do | Don't |
|---|---|
| `export const RatesCard = ({ rates }: RatesCardProps) => …` | `export default function RatesCard(props) {…}` |
| `color.text.secondary`, `radius.default` | `'#5B6478'`, `borderRadius: 16` |
| Pass data down, callbacks up | Call `useQuery` inside a `components/ui` file |
| Put timers and formatting in hooks/lib, validation in Yup schemas | Put `setInterval`, money maths or validation rules in JSX |
| `<Icon name="send" />` | `import { ArrowUp } from 'iconsax-react-native'` in a screen |
| Formik + `FormTextField` | `useState` per field, or another form library |
| `gap` in flex containers | Margin on every child |
| `accessibilityLabel` on icon buttons | Pressable `View`s with no role |
| Early return for loading/error | Nested ternaries three levels deep |

## 9. Imports & naming

- Path alias `@/` → `src/`.
- Order: React/RN → third-party → `@/` → relative. One blank line between groups.
- Booleans start with `is/has/can/should`; handlers `handleX` inside components, `onX` as props.
- Feature folders expose a public `index.ts`; import from it, not from deep paths, across features.
