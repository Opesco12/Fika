import { useState } from 'react';
import { AccessibilityInfo, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Formik, useFormikContext } from 'formik';
import * as Haptics from 'expo-haptics';
import { Button, Callout, EmptyState, ErrorState, FormTextField, OfflineBanner, Screen, Skeleton } from '@/components/ui';
import { useNetworkStatus } from '@/hooks';
import type { Contact } from '@/lib/api';
import { formatAmountInput, formatMoney, parseMoney } from '@/lib/money';
import { color, size, space, text } from '@/theme';
import { useContactsQuery, useRatesQuery, useRequestMoneyMutation } from '../api';
import { ContactPickerSheet, RequestAmountCard, RequestContactCard } from '../components';
import { contactFirstName, estimatePayerAmount, requestDeliveryNote } from '../request';
import { requestNoteMaxLength, requestSchema, type RequestValues } from '../schemas/requestSchema';

type RequestFormProps = {
  contacts: readonly Contact[];
  /** The submit mutation's state, owned by `RequestScreen` (it runs `onSubmit`). */
  submitError: Error | null;
  isSending: boolean;
  onEdit: () => void;
};

const RequestForm = ({ contacts, submitError, isSending, onEdit }: RequestFormProps) => {
  const router = useRouter();
  const { isOffline } = useNetworkStatus();
  const rates = useRatesQuery('NGN');
  const { values, errors, touched, submitCount, setFieldValue, setFieldTouched, submitForm, isSubmitting } = useFormikContext<RequestValues>();
  const [pickerVisible, setPickerVisible] = useState(false);

  const contact = contacts.find((item) => item.id === values.contactId) ?? contacts[0];
  const estimate = contact ? estimatePayerAmount(values.amount, contact.currency, rates.data) : null;
  const amountError = (touched.amount || submitCount > 0) && errors.amount ? errors.amount : undefined;
  const busy = isSubmitting || isSending;

  const handleAmount = (typed: string) => {
    onEdit();
    void setFieldValue('amount', formatAmountInput(typed, 'NGN'));
  };

  const handlePick = (picked: Contact) => {
    setPickerVisible(false);
    onEdit();
    void setFieldValue('contactId', picked.id);
  };

  if (!contact) return null;

  return (
    <Screen
      title="Request money"
      onBack={() => router.back()}
      footer={
        <>
          {submitError ? (
            <Text accessibilityRole="alert" style={styles.error}>
              {submitError.message}
            </Text>
          ) : null}
          <Button
            label="Send request"
            onPress={() => void submitForm()}
            loading={busy}
            disabled={isOffline}
            accessibilityHint={isOffline ? 'Requests are paused until you reconnect' : undefined}
          />
        </>
      }
    >
      {isOffline ? <OfflineBanner message="You’re offline. Requests are paused until you reconnect." /> : null}

      <RequestContactCard contact={contact} onChange={() => setPickerVisible(true)} />

      <RequestAmountCard
        value={values.amount}
        onChangeText={handleAmount}
        onBlur={() => void setFieldTouched('amount', true)}
        estimateLabel={`${contactFirstName(contact)} pays about`}
        estimate={estimate ? formatMoney(estimate) : null}
        error={amountError}
      />

      <FormTextField
        name="note"
        label="What’s it for? (optional)"
        placeholder="e.g. Shared fabric order"
        maxLength={requestNoteMaxLength}
        returnKeyType="done"
        autoCapitalize="sentences"
      />

      <Callout>{requestDeliveryNote(contact)}</Callout>

      <ContactPickerSheet
        visible={pickerVisible}
        contacts={contacts}
        selectedId={contact.id}
        onSelect={handlePick}
        onClose={() => setPickerVisible(false)}
      />
    </Screen>
  );
};

export const RequestScreen = () => {
  const router = useRouter();
  const contacts = useContactsQuery();
  const request = useRequestMoneyMutation();
  const { isOffline } = useNetworkStatus();

  const handleSubmit = async (values: RequestValues) => {
    const amount = parseMoney(values.amount, 'NGN');
    if (!amount || isOffline) return;
    try {
      const created = await request.mutateAsync({ contactId: values.contactId, amount, note: values.note });
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
      AccessibilityInfo.announceForAccessibility(`Request for ${formatMoney(created.amount)} sent to ${created.contactName}`);
      if (router.canGoBack()) router.back();
      else router.replace('/home');
    } catch {
      // The message is shown above the button (alert role announces it).
    }
  };

  if (!contacts.data) {
    return (
      <Screen title="Request money" onBack={() => router.back()}>
        {contacts.isError ? (
          <ErrorState title="We couldn’t load your contacts" description="Check your connection and try again." onRetry={() => void contacts.refetch()} />
        ) : (
          <View style={styles.loading}>
            <Skeleton height={size.rowMinHeight + space.xl} accessibilityLabel="Loading your contacts" />
            <Skeleton height={size.skeletonRatesCard + space.xl} accessibilityLabel="Loading" />
          </View>
        )}
      </Screen>
    );
  }

  if (contacts.data.length === 0) {
    return (
      <Screen title="Request money" onBack={() => router.back()}>
        <EmptyState title="No contacts yet" description="People you send money to or receive money from will show up here." />
      </Screen>
    );
  }

  const initialValues: RequestValues = { contactId: contacts.data[0].id, amount: '', note: '' };

  return (
    <Formik initialValues={initialValues} validationSchema={requestSchema} onSubmit={handleSubmit}>
      <RequestForm contacts={contacts.data} submitError={request.error} isSending={request.isPending} onEdit={request.reset} />
    </Formik>
  );
};

const styles = StyleSheet.create({
  loading: { gap: space.lg },
  error: { ...text.caption, color: color.text.danger, textAlign: 'center' },
});
