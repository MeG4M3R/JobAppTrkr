export const STATUSES = ['Applied', 'Interview', 'Offer', 'Rejected'] as const;
export type Status = (typeof STATUSES)[number];

export const STATUS_COLORS: Record<Status, string> = {
  Applied: '#3B82F6',
  Interview: '#F59E0B',
  Offer: '#22A06B',
  Rejected: '#E5484D',
};
