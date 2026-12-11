import type { PlaceholderScreenProps } from './PlaceholderScreen';

type CatalogEntry = Omit<PlaceholderScreenProps, 'onBack'>;

// TODO(phase 2): Replace onboarding and unlock route placeholders with the security flow.
// TODO(phase 3): Build home, add-money, convert, and request screens.
// TODO(phase 4): Build recipient selection, add-recipient, amount, and review screens.
// TODO(phase 5): Build confirmation, sent, tracking, and receipt screens.
// TODO(phase 6): Build activity, profile, notifications, and identity verification screens.
export const screenCatalog = {
  welcome: { title: 'Welcome', purpose: 'Your introduction to Fika and transfers across Africa.', phase: 2 },
  signUp: { title: 'Create your account', purpose: 'Add your country and phone number to get started.', phase: 2 },
  verifyPhone: { title: 'Verify your phone', purpose: 'Confirm your phone number with a one-time code.', phase: 2 },
  createPin: { title: 'Create a PIN', purpose: 'Choose a PIN to keep your account secure.', phase: 2 },
  biometrics: { title: 'Use biometrics', purpose: 'Unlock Fika with a supported biometric method.', phase: 2 },
  home: { title: 'Home', purpose: 'See your wallets, rates, quick actions and recent transfers.', phase: 3 },
  activity: { title: 'Activity', purpose: 'Review and filter your past transfers.', phase: 6 },
  profile: { title: 'Profile & settings', purpose: 'Manage your profile, limits and preferences.', phase: 6 },
  sendAmount: { title: 'Send money', purpose: 'Choose a recipient, enter an amount and review the live rate.', phase: 4 },
  review: { title: 'Review transfer', purpose: 'Check the recipient, amounts, rate and fee before confirming.', phase: 4 },
  confirm: { title: 'Confirm transfer', purpose: 'Authorize the transfer with biometrics or your PIN.', phase: 5 },
  sent: { title: 'On its way', purpose: 'See confirmation and continue to transfer tracking.', phase: 5 },
  recipients: { title: 'Recipients', purpose: 'Choose a saved recipient or add someone new.', phase: 4 },
  addRecipient: { title: 'Add recipient', purpose: 'Choose a payout method and verify the account name.', phase: 4 },
  tracking: { title: 'Transfer tracking', purpose: 'Follow your transfer as its status changes.', phase: 5 },
  receipt: { title: 'Receipt', purpose: 'Review the details of a completed transfer.', phase: 5 },
  addMoney: { title: 'Add money', purpose: 'Find your Fika account details and funding options.', phase: 3 },
  convert: { title: 'Convert', purpose: 'Move money between your own currency wallets.', phase: 3 },
  request: { title: 'Request money', purpose: 'Create a payment request for a contact.', phase: 3 },
  unlock: { title: 'Unlock Fika', purpose: 'Unlock your account with your PIN or biometrics.', phase: 2 },
  notifications: { title: 'Notifications', purpose: 'Review recent transfer and account updates.', phase: 6 },
  raiseLimit: { title: 'Raise your limit', purpose: 'Learn what is needed to increase your daily transfer limit.', phase: 6 },
  chooseId: { title: 'Choose an ID', purpose: 'Select an identity document for verification.', phase: 6 },
  selfie: { title: 'Selfie check', purpose: 'Complete the identity check with a guided selfie.', phase: 6 },
  checking: { title: 'We’re checking', purpose: 'Review the current status of your identity check.', phase: 6 },
} satisfies Record<string, CatalogEntry>;
