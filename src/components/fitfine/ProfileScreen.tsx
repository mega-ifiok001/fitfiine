import React, { useState, useEffect } from 'react';
import { useFitFine } from '@/contexts/FitFineContext';
import { supabase } from '@/lib/supabase';

const ProfileScreen: React.FC = () => {
  const { user, logout, wardrobeItems, theme, toggleTheme, setCurrentScreen } = useFitFine();
  const [savedOutfitsCount, setSavedOutfitsCount] = useState(0);
  const [likedOutfitsCount, setLikedOutfitsCount] = useState(0);
  const [showPremiumModal, setShowPremiumModal] = useState(false);

  useEffect(() => {
    if (user) {
      fetchStats();
    }
  }, [user]);

  const fetchStats = async () => {
    if (!user) return;

    const { count: savedCount } = await supabase
      .from('saved_outfits')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', user.id);

    const { count: likedCount } = await supabase
      .from('saved_outfits')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', user.id)
      .eq('is_liked', true);

    setSavedOutfitsCount(savedCount || 0);
    setLikedOutfitsCount(likedCount || 0);
  };

  const stats = [
    { label: 'Wardrobe Items', value: wardrobeItems.length },
    { label: 'Saved Outfits', value: savedOutfitsCount },
    { label: 'Liked Outfits', value: likedOutfitsCount }
  ];

  const menuItems = [
    {
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
        </svg>
      ),
      label: 'Saved Outfits',
      action: () => setCurrentScreen('saved' as any)
    },
    {
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
        </svg>
      ),
      label: 'Edit Profile',
      action: () => {}
    },
    {
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
        </svg>
      ),
      label: 'Notifications',
      action: () => {}
    },
    {
      icon: theme === 'dark' ? (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
      ) : (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
        </svg>
      ),
      label: theme === 'dark' ? 'Light Mode' : 'Dark Mode',
      action: toggleTheme
    },
    {
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      label: 'Help & Support',
      action: () => {}
    },
    {
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
        </svg>
      ),
      label: 'Privacy Policy',
      action: () => {}
    }
  ];

  return (
    <div className="min-h-screen bg-stone-900 pb-24">
      {/* Header */}
      <div className="px-6 pt-12 pb-6">
        <h1 className="text-2xl font-bold text-white mb-6">Profile</h1>

        {/* User card */}
        <div className="bg-stone-800 rounded-2xl p-6 mb-6">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center text-white text-2xl font-bold">
              {user?.fullName?.[0] || user?.email?.[0]?.toUpperCase() || 'U'}
            </div>
            <div className="flex-1">
              <h2 className="text-xl font-bold text-white">
                {user?.fullName || 'Fashion Lover'}
              </h2>
              <p className="text-stone-400 text-sm">{user?.email}</p>
            </div>
          </div>

          {/* Premium badge or upgrade button */}
          {user?.isPremium ? (
            <div className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-amber-500/20 to-orange-500/20 rounded-xl border border-amber-500/30">
              <svg className="w-5 h-5 text-amber-500" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" />
              </svg>
              <span className="text-amber-400 font-medium">Premium Member</span>
            </div>
          ) : (
            <button
              onClick={() => setShowPremiumModal(true)}
              className="w-full py-3 bg-gradient-to-r from-amber-500 to-orange-600 text-stone-900 font-semibold rounded-xl flex items-center justify-center gap-2"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" />
              </svg>
              Upgrade to Premium
            </button>
          )}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          {stats.map((stat, index) => (
            <div key={index} className="bg-stone-800 rounded-xl p-4 text-center">
              <p className="text-2xl font-bold text-white">{stat.value}</p>
              <p className="text-stone-500 text-xs">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Menu items */}
        <div className="bg-stone-800 rounded-2xl overflow-hidden">
          {menuItems.map((item, index) => (
            <button
              key={index}
              onClick={item.action}
              className="w-full flex items-center gap-4 px-4 py-4 hover:bg-stone-700 transition-colors border-b border-stone-700 last:border-b-0"
            >
              <div className="text-stone-400">{item.icon}</div>
              <span className="text-white flex-1 text-left">{item.label}</span>
              <svg className="w-5 h-5 text-stone-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          ))}
        </div>

        {/* Logout button */}
        <button
          onClick={logout}
          className="w-full mt-6 py-4 bg-red-500/10 hover:bg-red-500/20 text-red-400 font-medium rounded-xl flex items-center justify-center gap-2 transition-colors"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
          Sign Out
        </button>

        {/* App version */}
        <p className="text-center text-stone-600 text-sm mt-6">
          FitFine v1.0.0
        </p>
      </div>

      {/* Premium Modal */}
      {showPremiumModal && (
        <div className="fixed inset-0 z-50 bg-stone-900/95 backdrop-blur-sm flex items-end justify-center">
          <div className="bg-stone-800 rounded-t-3xl w-full max-w-lg p-6 animate-slide-up">
            <div className="w-12 h-1 bg-stone-700 rounded-full mx-auto mb-6"></div>
            
            <div className="text-center mb-6">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center">
                <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" />
                </svg>
              </div>
              <h2 className="text-2xl font-bold text-white mb-2">Go Premium</h2>
              <p className="text-stone-400">Unlock unlimited styling power</p>
            </div>

            <div className="space-y-3 mb-6">
              {[
                'Unlimited outfit generations',
                'Advanced style learning',
                'Seasonal capsule planning',
                'Priority AI processing',
                'Exclusive style tips'
              ].map((feature, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-amber-500/20 flex items-center justify-center">
                    <svg className="w-4 h-4 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <span className="text-white">{feature}</span>
                </div>
              ))}
            </div>

            <div className="bg-stone-700/50 rounded-xl p-4 mb-6">
              <div className="flex items-baseline justify-center gap-1">
                <span className="text-3xl font-bold text-white">$9.99</span>
                <span className="text-stone-400">/month</span>
              </div>
              <p className="text-center text-stone-500 text-sm mt-1">Cancel anytime</p>
            </div>

            <button className="w-full py-4 bg-gradient-to-r from-amber-500 to-orange-600 text-stone-900 font-semibold rounded-xl mb-3">
              Start Free Trial
            </button>

            <button
              onClick={() => setShowPremiumModal(false)}
              className="w-full py-3 text-stone-400 font-medium"
            >
              Maybe Later
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfileScreen;
