export interface Event {
  id: string;
  title: string;
  category: string; // "アート" | "音楽"
  musicGenre: string[]; // ["ロック・オルタナ", ...]
  isInternational: boolean;
  startDate: string | null; // "YYYY-MM-DD"
  venue: string;
  city: string;
  checked: boolean;
  url: string | null;
  source: string;
}
