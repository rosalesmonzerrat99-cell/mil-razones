export interface Reason {
  id: string;
  text: string;
  number: number;
}

export interface HistoryEvent {
  id: string;
  date: string;
  title: string;
  quote?: string;
  description: string;
  images: string[];
}

export interface Letter {
  id: string;
  mood: string;
  title: string;
  emoji: string;
  content: string;
  isLocked: boolean;
  isUnlockedByAnswer?: boolean;
  unlockQuestion?: string;
  unlockAnswer?: string;
}

export interface Song {
  id: string;
  title: string;
  artist: string;
  url: string; // URL can be a direct sound file or YouTube/Spotify link
  audioUrl?: string; // fallback or real local sound file for the web audio api
  coverUrl: string;
}

export interface Coupon {
  id: string;
  title: string;
  description: string;
  icon: string;
  isValid: boolean;
  redeemedAt?: string;
}

export interface TriviaQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number; // Index in the options array
}

export interface AppSettings {
  startDate: string; // ISO string of the anniversary
  partnerName: string; // e.g., "Fabiana"
  appName: string; // e.g., "Mil razones"
}

export interface AppState {
  reasons: Reason[];
  history: HistoryEvent[];
  letters: Letter[];
  songs: Song[];
  coupons: Coupon[];
  trivia: TriviaQuestion[];
  settings: AppSettings;
}
