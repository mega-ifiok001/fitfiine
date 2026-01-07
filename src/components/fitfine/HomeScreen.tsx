import React, { useState, useEffect } from 'react';
import { useFitFine } from '@/contexts/FitFineContext';
import DemoWardrobe from './DemoWardrobe';
import DailyOutfitWidget from './DailyOutfitWidget';

const HomeScreen: React.FC = () => {
  const { user, wardrobeItems, setCurrentScreen, dailyGenerationsLeft, theme, toggleTheme } = useFitFine();
  const [greeting, setGreeting] = useState('Good morning');
  const [weather, setWeather] = useState({ temp: '22°C', condition: 'Sunny' });
  const [showDemoModal, setShowDemoModal] = useState(false);

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Good morning');
    else if (hour < 18) setGreeting('Good afternoon');
    else setGreeting('Good evening');
    
    // Show demo modal if wardrobe is empty
    if (wardrobeItems.length === 0) {
      const timer = setTimeout(() => setShowDemoModal(true), 1000);
      return () => clearTimeout(timer);
    }
  }, [wardrobeItems.length]);

  const quickActions = [
    {
      title: 'Generate Outfit',
      description: 'AI-powered styling',
      icon: (
        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" />
        </svg>
      ),
      color: 'bg-gradient-to-br from-amber-500 to-orange-600',
      action: () => setCurrentScreen('outfit')
    },
    {
      title: 'Add Clothes',
      description: 'Expand wardrobe',
      icon: (
        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4.5v15m7.5-7.5h-15" />
        </svg>
      ),
      color: 'bg-gradient-to-br from-emerald-500 to-teal-600',
      action: () => setCurrentScreen('upload')
    }
  ];

  const stats = [
    { label: 'Items', value: wardrobeItems.length, icon: '👔' },
    { label: 'Outfits', value: Math.floor(wardrobeItems.length / 3), icon: '✨' },
    { label: 'Favorites', value: wardrobeItems.filter(i => i.is_favorite).length, icon: '💛' }
  ];

  const categoryBreakdown = [
    { name: 'Tops', count: wardrobeItems.filter(i => i.category === 'top').length, color: 'bg-blue-500' },
    { name: 'Bottoms', count: wardrobeItems.filter(i => i.category === 'bottom').length, color: 'bg-purple-500' },
    { name: 'Shoes', count: wardrobeItems.filter(i => i.category === 'shoes').length, color: 'bg-pink-500' },
    { name: 'Outerwear', count: wardrobeItems.filter(i => i.category === 'outerwear').length, color: 'bg-orange-500' },
    { name: 'Accessories', count: wardrobeItems.filter(i => i.category === 'accessories').length, color: 'bg-teal-500' },
    { name: 'Dresses', count: wardrobeItems.filter(i => i.category === 'dress').length, color: 'bg-rose-500' }
  ];

  return (
    <div className="min-h-screen bg-stone-900 pb-24">
      {/* Demo Wardrobe Modal */}
      {showDemoModal && <DemoWardrobe onClose={() => setShowDemoModal(false)} />}
      
      {/* Header */}
      <div className="px-6 pt-12 pb-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <p className="text-stone-400 text-sm">{greeting}</p>
            <h1 className="text-2xl font-bold text-white">
              {user?.fullName?.split(' ')[0] || 'Stylist'}
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={toggleTheme}
              className="w-10 h-10 rounded-full bg-stone-800 flex items-center justify-center text-stone-400 hover:text-white transition-colors"
            >
              {theme === 'light' ? (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                </svg>
              ) : (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              )}
            </button>
            <button 
              onClick={() => setCurrentScreen('profile')}
              className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center text-white font-semibold"
            >
              {user?.fullName?.[0] || user?.email?.[0]?.toUpperCase() || 'U'}
            </button>
          </div>
        </div>

        {/* Weather card */}
        <div className="bg-gradient-to-r from-stone-800 to-stone-800/50 rounded-2xl p-4 flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-amber-500/20 flex items-center justify-center">
              <svg className="w-6 h-6 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
            </div>
            <div>
              <p className="text-white font-semibold">{weather.temp}</p>
              <p className="text-stone-400 text-sm">{weather.condition}</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-stone-400 text-sm">Generations left</p>
            <p className="text-amber-500 font-bold text-lg">{dailyGenerationsLeft}</p>
          </div>
        </div>

        {/* Daily Outfit Widget */}
        {wardrobeItems.length >= 3 && <DailyOutfitWidget />}
      </div>

      {/* Quick Actions */}
      <div className="px-6 mb-8">
        <h2 className="text-lg font-semibold text-white mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 gap-4">
          {quickActions.map((action, index) => (
            <button
              key={index}
              onClick={action.action}
              className={`${action.color} rounded-2xl p-5 text-left transition-all duration-200 active:scale-[0.98] hover:shadow-lg`}
            >
              <div className="text-white/90 mb-3">{action.icon}</div>
              <h3 className="text-white font-semibold">{action.title}</h3>
              <p className="text-white/70 text-sm">{action.description}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Stats */}
      <div className="px-6 mb-8">
        <h2 className="text-lg font-semibold text-white mb-4">Your Wardrobe</h2>
        <div className="grid grid-cols-3 gap-3">
          {stats.map((stat, index) => (
            <div key={index} className="bg-stone-800 rounded-2xl p-4 text-center">
              <p className="text-2xl mb-1">{stat.icon}</p>
              <p className="text-2xl font-bold text-white">{stat.value}</p>
              <p className="text-stone-400 text-sm">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Category Breakdown */}
      <div className="px-6 mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-white">Categories</h2>
          <button 
            onClick={() => setCurrentScreen('wardrobe')}
            className="text-amber-500 text-sm font-medium"
          >
            View All
          </button>
        </div>
        <div className="space-y-3">
          {categoryBreakdown.map((cat, index) => (
            <div key={index} className="flex items-center gap-3">
              <div className={`w-3 h-3 rounded-full ${cat.color}`}></div>
              <span className="text-stone-300 flex-1">{cat.name}</span>
              <span className="text-stone-500">{cat.count} items</span>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Items */}
      {wardrobeItems.length > 0 && (
        <div className="px-6 mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-white">Recent Additions</h2>
            <button 
              onClick={() => setCurrentScreen('wardrobe')}
              className="text-amber-500 text-sm font-medium"
            >
              See All
            </button>
          </div>
          <div className="flex gap-3 overflow-x-auto pb-2 -mx-6 px-6 scrollbar-hide">
            {wardrobeItems.slice(0, 6).map((item) => (
              <div key={item.id} className="flex-shrink-0 w-24">
                <div className="w-24 h-24 rounded-xl overflow-hidden bg-stone-800">
                  <img 
                    src={item.image_url} 
                    alt={item.ai_detected_type || item.category}
                    className="w-full h-full object-cover"
                  />
                </div>
                <p className="text-stone-400 text-xs mt-2 truncate capitalize">
                  {item.ai_detected_type || item.category}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Empty state */}
      {wardrobeItems.length === 0 && (
        <div className="px-6">
          <div className="bg-stone-800/50 rounded-2xl p-8 text-center">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-amber-500/20 flex items-center justify-center">
              <svg className="w-8 h-8 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4.5v15m7.5-7.5h-15" />
              </svg>
            </div>
            <h3 className="text-white font-semibold mb-2">Start Building Your Wardrobe</h3>
            <p className="text-stone-400 text-sm mb-4">
              Upload photos of your clothes to get personalized outfit recommendations
            </p>
            <button
              onClick={() => setCurrentScreen('upload')}
              className="px-6 py-3 bg-amber-500 hover:bg-amber-400 text-stone-900 font-semibold rounded-xl transition-colors"
            >
              Add Your First Item
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default HomeScreen;
