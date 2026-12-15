export const getFirstName = (name: string | null | undefined): string =>
  name?.trim().split(/\s+/)[0] || 'there';

export const getInitials = (name: string | null | undefined): string => {
  const parts = name?.trim().split(/\s+/).filter(Boolean) ?? [];
  if (parts.length === 0) return 'F';
  return parts.length === 1
    ? (parts[0]?.slice(0, 1) ?? 'F').toUpperCase()
    : `${parts[0]?.[0] ?? ''}${parts[parts.length - 1]?.[0] ?? ''}`.toUpperCase();
};
