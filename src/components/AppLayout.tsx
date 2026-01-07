import React from 'react';
import { FitFineProvider, useFitFine } from '@/contexts/FitFineContext';
import OnboardingScreen from '@/components/fitfine/OnboardingScreen';
import AuthScreen from '@/components/fitfine/AuthScreen';
import HomeScreen from '@/components/fitfine/HomeScreen';
import WardrobeScreen from '@/components/fitfine/WardrobeScreen';
import UploadScreen from '@/components/fitfine/UploadScreen';
import OutfitScreen from '@/components/fitfine/OutfitScreen';
import ProfileScreen from '@/components/fitfine/ProfileScreen';
import SavedOutfitsScreen from '@/components/fitfine/SavedOutfitsScreen';
import BottomNav from '@/components/fitfine/BottomNav';

const FitFineApp: React.FC = () => {
  const { currentScreen, isAuthenticated } = useFitFine();

  const renderScreen = () => {
    // Non-authenticated screens
    if (!isAuthenticated) {
      if (currentScreen === 'onboarding') return <OnboardingScreen />;
      if (currentScreen === 'auth') return <AuthScreen />;
      return <OnboardingScreen />;
    }

    // Authenticated screens
    switch (currentScreen) {
      case 'home':
        return <HomeScreen />;
      case 'wardrobe':
        return <WardrobeScreen />;
      case 'upload':
        return <UploadScreen />;
      case 'outfit':
        return <OutfitScreen />;
      case 'profile':
        return <ProfileScreen />;
      case 'saved':
        return <SavedOutfitsScreen />;
      default:
        return <HomeScreen />;
    }
  };

  const showBottomNav = isAuthenticated && !['onboarding', 'auth', 'upload', 'saved'].includes(currentScreen);

  return (
    <div className="min-h-screen bg-stone-900 max-w-lg mx-auto relative">
      {/* Status bar spacer for mobile */}
      <div className="h-safe-top bg-stone-900"></div>
      
      {renderScreen()}
      
      {showBottomNav && <BottomNav />}
    </div>
  );
};

const AppLayout: React.FC = () => {
  return (
    <FitFineProvider>
      <FitFineApp />
    </FitFineProvider>
  );
};

export default AppLayout;
