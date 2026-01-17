
export type Mood = 'Funny' | 'Romantic' | 'Sad' | 'Motivational' | 'Professional' | 'Sarcastic' | 'Hype' | 'Aesthetic';
export type Language = 'English' | 'Hinglish' | 'Hindi' | 'Spanish' | 'French';
export type Platform = 'Instagram' | 'TikTok' | 'YouTube Shorts' | 'LinkedIn' | 'X/Twitter';

export interface GeneratedCaption {
  text: string;
  hookType: string;
  engagementTip: string;
}

export interface GenerationResult {
  id: string;
  timestamp: number;
  description: string;
  mood: Mood;
  language: Language;
  platform: Platform;
  captions: GeneratedCaption[];
  hashtags: string[];
}

export interface AppState {
  description: string;
  mood: Mood;
  language: Language;
  platform: Platform;
  isLoading: boolean;
  error: string | null;
  history: GenerationResult[];
  lastResult: GenerationResult | null;
}
