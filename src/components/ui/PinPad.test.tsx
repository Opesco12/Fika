import { act } from 'react';
import type { ReactElement } from 'react';
import { createRoot, type TestInstance } from 'test-renderer';
import { describe, expect, it, vi } from 'vitest';
import { OtpInput } from './OtpInput';
import { PinDots } from './PinDots';
import { PinPad } from './PinPad';

vi.mock('expo-haptics', () => ({ selectionAsync: vi.fn(() => Promise.resolve()) }));
vi.mock('./Icon', () => ({ Icon: () => null }));
vi.mock('react-native-reanimated', () => ({
  __esModule: true,
  default: { View: 'View' },
  useAnimatedStyle: () => ({}),
  useReducedMotion: () => true,
  useSharedValue: () => ({ get: () => 0, set: () => undefined }),
  withSequence: () => ({}),
  withTiming: () => ({}),
}));

const renderComponent = async (element: ReactElement) => {
  const root = createRoot({ textComponentTypes: ['Text'] });
  await act(async () => root.render(element));
  return root;
};

const findByLabel = (root: ReturnType<typeof createRoot>, label: string): TestInstance => {
  const match = root.container.queryAll((instance) => instance.props.accessibilityLabel === label)[0];
  if (!match) throw new Error(`Could not find an element labeled "${label}".`);
  return match;
};

const invoke = async (target: TestInstance, propName: string, value?: string): Promise<void> => {
  const candidate: unknown = target.props[propName];
  if (typeof candidate !== 'function') throw new Error(`Expected ${propName} to be a function.`);
  await act(async () => {
    if (value === undefined) (candidate as () => void)();
    else (candidate as (nextValue: string) => void)(value);
  });
};

describe('PinPad', () => {
  it('sends a digit and supports delete and biometric keys with accessible labels', async () => {
    const onDigit = vi.fn();
    const onDelete = vi.fn();
    const onBiometrics = vi.fn();
    const root = await renderComponent(
      <PinPad
        value="2"
        onDigit={onDigit}
        onDelete={onDelete}
        variant="dark"
        leftKey={{ accessibilityLabel: 'Unlock with biometrics', onPress: onBiometrics }}
      />,
    );

    await invoke(findByLabel(root, 'Enter 1'), 'onPress');
    await invoke(findByLabel(root, 'Delete last digit'), 'onPress');
    await invoke(findByLabel(root, 'Unlock with biometrics'), 'onPress');

    expect(onDigit).toHaveBeenCalledWith('1');
    expect(onDelete).toHaveBeenCalledOnce();
    expect(onBiometrics).toHaveBeenCalledOnce();
  });

  it('stops accepting digits when the PIN is complete', async () => {
    const onDigit = vi.fn();
    const root = await renderComponent(<PinPad value="1234" onDigit={onDigit} onDelete={() => undefined} />);
    const digitKey = findByLabel(root, 'Enter 1');

    expect(digitKey.props.disabled).toBe(true);
    expect(digitKey.props.accessibilityState).toMatchObject({ disabled: true });
    await invoke(digitKey, 'onPress');
    expect(onDigit).not.toHaveBeenCalled();
  });
});

describe('PinDots and OtpInput', () => {
  it('announces PIN entry progress and error state', async () => {
    const root = await renderComponent(<PinDots value="25" state="error" />);

    expect(findByLabel(root, 'Incorrect PIN. 2 of 4 digits entered').props.accessibilityRole).toBe('image');
  });

  it('accepts pasted digits and strips non-numeric characters', async () => {
    const onChange = vi.fn();
    const root = await renderComponent(<OtpInput value="" onChange={onChange} />);

    await invoke(findByLabel(root, '6-digit verification code'), 'onChangeText', '12a34567');

    expect(onChange).toHaveBeenLastCalledWith('123456');
  });
});
