import { useState } from 'react';
import { Formik } from 'formik';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Redirect, useRouter } from 'expo-router';
import {
  AmountText,
  Avatar,
  Button,
  Card,
  CurrencyPill,
  EmptyState,
  ErrorState,
  FilterChips,
  FormTextField,
  Icon,
  IconButton,
  ListRow,
  OfflineBanner,
  OtpInput,
  PinDots,
  PinPad,
  ProgressBar,
  Screen,
  Sheet,
  Skeleton,
  StatusChip,
  Switch,
  TextField,
} from '@/components/ui';
import { border, color, radius, size, space, text } from '@/theme';

const filterOptions = [
  { label: 'All', value: 'all' },
  { label: 'Sent', value: 'sent' },
  { label: 'Received', value: 'received' },
];

const UiCatalogRoute = () => {
  if (!__DEV__) return <Redirect href="/" />;
  return <UiCatalogScreen />;
};

const UiCatalogScreen = () => {
  const router = useRouter();
  const [amount, setAmount] = useState('500,000');
  const [switchValue, setSwitchValue] = useState(true);
  const [filter, setFilter] = useState('all');
  const [sheetVisible, setSheetVisible] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const [pin, setPin] = useState('27');
  const [otp, setOtp] = useState('4829');

  return (
    <Screen title="UI catalogue" onBack={router.back}>
      <Text style={styles.intro}>Shared Fika components, using the current design tokens.</Text>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Actions</Text>
        <View style={styles.stack}>
          <Button label="Primary action" onPress={() => undefined} />
          <Button label="Accent action" onPress={() => undefined} variant="accent" />
          <Button label="Secondary action" onPress={() => undefined} variant="secondary" />
          <Button label="Quiet action" onPress={() => undefined} variant="ghost" />
          <IconButton icon="help" accessibilityLabel="Get help" onPress={() => undefined} />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Surfaces and identity</Text>
        <Card>
          <ListRow leading={<Avatar initials="KM" />} title="Kwame Mensah" subtitle="Ghana · Mobile money" trailing={<Icon name="chevronRight" color={color.text.secondary} />} onPress={() => undefined} />
          <View style={styles.inline}>
            <StatusChip status="pending" label="On its way" showDot />
            <StatusChip status="success" label="Delivered" />
          </View>
        </Card>
        <View style={styles.inline}>
          <CurrencyPill code="NGN" onPress={() => setSheetVisible(true)} />
          <CurrencyPill code="GHS" />
          <AmountText money={{ amountMinor: 50150000, currency: 'NGN' }} size="amountLg" muteDecimals />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Inputs</Text>
        <TextField label="Amount" value={amount} onChangeText={setAmount} keyboardType="decimal-pad" />
        <Formik initialValues={{ phone: '' }} onSubmit={() => Promise.resolve()}>
          <FormTextField name="phone" label="Phone number" keyboardType="phone-pad" />
        </Formik>
        <OtpInput value={otp} onChange={setOtp} />
        <PinDots value={pin} />
        <PinDots value={pin} state="error" />
        <PinPad value={pin} onDigit={(digit) => setPin((current) => current + digit)} onDelete={() => setPin((current) => current.slice(0, -1))} />
        <View style={styles.darkKeypad}>
          <PinDots value={pin} variant="dark" />
          <PinPad
            value={pin}
            variant="dark"
            leftKey={{ accessibilityLabel: 'Unlock with biometrics', onPress: () => undefined }}
            onDigit={(digit) => setPin((current) => current + digit)}
            onDelete={() => setPin((current) => current.slice(0, -1))}
          />
        </View>
        <Switch label="Hide balances" value={switchValue} onValueChange={setSwitchValue} />
        <FilterChips options={filterOptions} value={filter} onChange={setFilter} />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Feedback</Text>
        <OfflineBanner />
        <ProgressBar progress={0.64} accessibilityLabel="Transfer progress" />
        <Skeleton height={space.xxl} />
        <EmptyState title="No transfers yet" description="Your recent activity will appear here." action={{ label: 'Send money', onPress: () => undefined }} />
        <ErrorState description="Check your connection and try again." onRetry={() => setRetryCount((count) => count + 1)} />
        {retryCount > 0 ? <Text style={styles.caption}>Tried again {retryCount} times.</Text> : null}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Overlays</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Open sheet preview" onPress={() => setSheetVisible(true)} style={styles.openSheet}>
          <Text style={styles.openSheetText}>Open Gorhom sheet</Text>
        </Pressable>
      </View>

      <Sheet visible={sheetVisible} onClose={() => setSheetVisible(false)}>
        <Text accessibilityRole="header" style={styles.sheetTitle}>Choose a wallet</Text>
        <ListRow leading={<Avatar initials="NG" />} title="Naira wallet" subtitle="Available balance" trailing={<AmountText money={{ amountMinor: 128450000, currency: 'NGN' }} size="amountSm" />} />
        <ListRow leading={<Avatar initials="GH" />} title="Ghana cedi wallet" subtitle="Available balance" trailing={<AmountText money={{ amountMinor: 241050, currency: 'GHS' }} size="amountSm" />} />
        <Button label="Done" onPress={() => setSheetVisible(false)} />
      </Sheet>
    </Screen>
  );
};

export default UiCatalogRoute;

const styles = StyleSheet.create({
  intro: { ...text.body, color: color.text.secondary },
  section: { gap: space.md },
  sectionTitle: { ...text.sectionLabel, color: color.text.secondary },
  stack: { gap: space.sm, alignItems: 'stretch' },
  inline: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: space.sm },
  caption: { ...text.caption, color: color.text.secondary },
  openSheet: { minHeight: size.touchMin, alignItems: 'center', justifyContent: 'center', borderRadius: radius.default, backgroundColor: color.surface.card, borderWidth: border.hairline, borderColor: color.border.default },
  openSheetText: { ...text.button, color: color.text.primary },
  sheetTitle: { ...text.headerTitle, color: color.text.primary, marginTop: space.xs },
  darkKeypad: { gap: space.lg, padding: space.lg, borderRadius: radius.default, backgroundColor: color.bg.dark },
});
