export type User = {
  id: number;
  name: string;
  phone: string;
  membership: {
    planId: number;
    endDate: string;
    visitsLeft: number | null;
  } | null;
  visits: string[];
}