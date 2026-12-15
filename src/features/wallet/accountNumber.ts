/** Groups a NUBAN-style 10-digit number as "901 234 5678"; other lengths in fours. Display only. */
export const formatAccountNumber = (accountNumber: string): string => {
  const digits = accountNumber.replace(/\D/g, '');
  if (digits.length === 10) return `${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6)}`;
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
};

/** Account number read digit by digit for screen readers: "9 0 1, 2 3 4, 5 6 7 8". */
export const spokenAccountNumber = (accountNumber: string): string =>
  formatAccountNumber(accountNumber)
    .split(' ')
    .map((group) => group.split('').join(' '))
    .join(', ');

export type ShareableAccount = { accountNumber: string; accountName: string | null; bankName: string };

/** Plain-text message for the share sheet. */
export const accountShareMessage = ({ accountNumber, accountName, bankName }: ShareableAccount): string =>
  [
    'My Fika account details',
    `Account number: ${formatAccountNumber(accountNumber)}`,
    accountName ? `Account name: ${accountName}` : null,
    `Bank: ${bankName}`,
  ]
    .filter((line): line is string => line !== null)
    .join('\n');
