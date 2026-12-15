import { Alert, Share, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button, ErrorState, Screen, Skeleton } from '@/components/ui';
import { useProfileStore } from '@/lib/profile/profileStore';
import { color, size, space, text } from '@/theme';
import { accountShareMessage } from '../accountNumber';
import { useFundingAccountQuery } from '../api';
import { AccountDetailsCard, FundingOptionsList, type FundingOption } from '../components';
import { useCopyToClipboard } from '../hooks/useCopyToClipboard';

const demoOnlyMessage = 'This isn’t available in the demo yet. Transfer from any Nigerian bank app to your Fika account instead.';

export const AddMoneyScreen = () => {
  const router = useRouter();
  const account = useFundingAccountQuery();
  const firstName = useProfileStore((state) => state.firstName);
  const lastName = useProfileStore((state) => state.lastName);
  const { copied, copy } = useCopyToClipboard();

  const accountName = [firstName, lastName].filter(Boolean).join(' ') || null;

  const handleCopy = () => {
    if (!account.data) return;
    void copy(account.data.accountNumber, 'Account number copied');
  };
  const handleShare = () => {
    if (!account.data) return;
    const message = accountShareMessage({ ...account.data, accountName });
    void Share.share({ message, title: 'My Fika account details' }).catch(() => undefined);
  };

  const options: FundingOption[] = [
    { key: 'card', title: 'Debit card', subtitle: 'Instant · Nigerian cards only', leading: { icon: 'card' }, onPress: () => Alert.alert('Debit card', demoOnlyMessage) },
    { key: 'ussd', title: 'USSD code', subtitle: 'No internet needed', leading: { glyph: '*#' }, onPress: () => Alert.alert('USSD code', demoOnlyMessage) },
  ];

  const renderAccount = () => {
    if (account.data) {
      return <AccountDetailsCard {...account.data} accountName={accountName} copied={copied} onCopy={handleCopy} />;
    }
    if (account.isError) {
      return <ErrorState title="We couldn’t load your account" description="Check your connection and try again." onRetry={() => void account.refetch()} />;
    }
    return <Skeleton height={size.skeletonDetailsCard} accessibilityLabel="Loading your account details" />;
  };

  return (
    <Screen
      title="Add money"
      onBack={() => router.back()}
      footer={<Button label="Share account details" onPress={handleShare} disabled={!account.data} />}
    >
      <View style={styles.intro}>
        <Text accessibilityRole="header" style={styles.heading}>
          Top up your Naira wallet
        </Text>
        <Text style={styles.body}>Transfer from any Nigerian bank app to your Fika account. It usually lands in minutes.</Text>
      </View>

      {renderAccount()}

      <Text accessibilityRole="header" style={styles.section}>
        OTHER WAYS
      </Text>
      <FundingOptionsList options={options} />
    </Screen>
  );
};

const styles = StyleSheet.create({
  intro: { gap: space.xs, paddingTop: space.xs },
  heading: { ...text.heading, color: color.text.primary },
  body: { ...text.body, color: color.text.secondary },
  section: { ...text.sectionLabel, color: color.text.secondary, paddingTop: space.xs },
});
