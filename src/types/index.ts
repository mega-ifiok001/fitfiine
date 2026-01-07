export interface User {
  id: string;
  email: string;
  fullName?: string;
  avatarUrl?: string;
  isPremium: boolean;
  dailyGenerationsUsed: number;
}

export interface WardrobeItem {
  id: string;
  user_id: string;
  image_url: string;
  category: 'top' | 'bottom' | 'shoes' | 'outerwear' | 'accessories' | 'dress';
  color?: string;
  occasion?: string[];
  season?: string[];
  tags?: string[];
  ai_detected_type?: string;
  ai_detected_color?: string;
  ai_detected_style?: string;
  is_favorite: boolean;
  wear_count: number;
  created_at: string;
}

export interface Outfit {
  id: string;
  name: string;
  items: string[];
  itemDetails: WardrobeItem[];
  occasion?: string;
  weather?: string;
  style?: string;
  explanation: string;
  styling_tips?: string;
  missing_items?: string[];
  is_liked?: boolean;
}

export interface SavedOutfit {
  id: string;
  user_id: string;
  name?: string;
  items: any;
  occasion?: string;
  weather?: string;
  style?: string;
  ai_explanation?: string;
  rating?: number;
  is_liked?: boolean;
  created_at: string;
}

export interface StylePreferences {
  favoriteColors?: string[];
  avoidColors?: string[];
  preferredStyles?: string[];
  bodyType?: string;
}

export type Screen = 'onboarding' | 'auth' | 'home' | 'wardrobe' | 'outfit' | 'profile' | 'upload' | 'saved';
export type Theme = 'light' | 'dark';
