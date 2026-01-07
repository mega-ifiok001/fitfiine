import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase } from '@/lib/supabase';
import { User, WardrobeItem, Outfit, Screen, Theme, StylePreferences } from '@/types';

interface FitFineContextType {
  user: User | null;
  setUser: (user: User | null) => void;
  isAuthenticated: boolean;
  wardrobeItems: WardrobeItem[];
  setWardrobeItems: (items: WardrobeItem[]) => void;
  currentScreen: Screen;
  setCurrentScreen: (screen: Screen) => void;
  theme: Theme;
  toggleTheme: () => void;
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
  generatedOutfits: Outfit[];
  setGeneratedOutfits: (outfits: Outfit[]) => void;
  stylePreferences: StylePreferences;
  setStylePreferences: (prefs: StylePreferences) => void;
  dailyGenerationsLeft: number;
  logout: () => Promise<void>;
  refreshWardrobe: () => Promise<void>;
}

const FitFineContext = createContext<FitFineContextType | undefined>(undefined);

export const FitFineProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [wardrobeItems, setWardrobeItems] = useState<WardrobeItem[]>([]);
  const [currentScreen, setCurrentScreen] = useState<Screen>('onboarding');
  const [theme, setTheme] = useState<Theme>('light');
  const [isLoading, setIsLoading] = useState(false);
  const [generatedOutfits, setGeneratedOutfits] = useState<Outfit[]>([]);
  const [stylePreferences, setStylePreferences] = useState<StylePreferences>({});

  const isAuthenticated = !!user;
  const dailyGenerationsLeft = user?.isPremium ? 999 : Math.max(0, 5 - (user?.dailyGenerationsUsed || 0));

  useEffect(() => {
    // Check for existing session
    const checkSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        setUser({
          id: session.user.id,
          email: session.user.email || '',
          fullName: session.user.user_metadata?.full_name,
          avatarUrl: session.user.user_metadata?.avatar_url,
          isPremium: false,
          dailyGenerationsUsed: 0
        });
        setCurrentScreen('home');
      }
    };
    checkSession();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        setUser({
          id: session.user.id,
          email: session.user.email || '',
          fullName: session.user.user_metadata?.full_name,
          avatarUrl: session.user.user_metadata?.avatar_url,
          isPremium: false,
          dailyGenerationsUsed: 0
        });
        setCurrentScreen('home');
      } else {
        setUser(null);
        setCurrentScreen('onboarding');
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (user) {
      refreshWardrobe();
    }
  }, [user]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setWardrobeItems([]);
    setGeneratedOutfits([]);
    setCurrentScreen('onboarding');
  };

  const refreshWardrobe = async () => {
    if (!user) return;
    
    const { data, error } = await supabase
      .from('wardrobe_items')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });
    
    if (data && !error) {
      setWardrobeItems(data);
    }
  };

  return (
    <FitFineContext.Provider value={{
      user,
      setUser,
      isAuthenticated,
      wardrobeItems,
      setWardrobeItems,
      currentScreen,
      setCurrentScreen,
      theme,
      toggleTheme,
      isLoading,
      setIsLoading,
      generatedOutfits,
      setGeneratedOutfits,
      stylePreferences,
      setStylePreferences,
      dailyGenerationsLeft,
      logout,
      refreshWardrobe
    }}>
      {children}
    </FitFineContext.Provider>
  );
};

export const useFitFine = () => {
  const context = useContext(FitFineContext);
  if (!context) {
    throw new Error('useFitFine must be used within FitFineProvider');
  }
  return context;
};
