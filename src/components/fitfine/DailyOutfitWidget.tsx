import React, { useState, useEffect } from 'react';
import { useFitFine } from '@/contexts/FitFineContext';
import { supabase } from '@/lib/supabase';
import { Outfit, WardrobeItem } from '@/types';

const DailyOutfitWidget: React.FC = () => {
  const { wardrobeItems, setCurrentScreen } = useFitFine();
  const [dailyOutfit, setDailyOutfit] = useState<Outfit | null>(null);
  const [loading, setLoading] = useState(false);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    if (wardrobeItems.length >= 3) {
      generateDailyOutfit();
    }
  }, [wardrobeItems]);

  const generateDailyOutfit = async () => {
    setLoading(true);
    
    try {
      // Get current weather/time-based suggestion
      const hour = new Date().getHours();
      let occasion = 'casual';
      if (hour >= 9 && hour <= 17) occasion = 'work';
      if (hour >= 18) occasion = 'date';
      
      const weather = 'warm'; // Default, could integrate real weather API
      const style = 'simple';

      const { data, error } = await supabase.functions.invoke('generate-outfit', {
        body: {
          wardrobeItems,
          occasion,
          weather,
          style
        }
      });

      if (data?.success && data.outfits?.[0]) {
        setDailyOutfit(data.outfits[0]);
      }
    } catch (err) {
      console.error('Failed to generate daily outfit:', err);
    } finally {
      setLoading(false);
    }
  };

  if (wardrobeItems.length < 3) return null;

  return (
    <div className="bg-gradient-to-br from-amber-500/20 to-orange-500/20 border border-amber-500/30 rounded-2xl overflow-hidden">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full p-4 flex items-center justify-between"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/30 flex items-center justify-center">
            <svg className="w-5 h-5 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
          </div>
          <div className="text-left">
            <p className="text-amber-400 font-medium">Today's Outfit</p>
            <p className="text-stone-400 text-sm">AI-picked for you</p>
          </div>
        </div>
        <svg 
          className={`w-5 h-5 text-amber-500 transition-transform ${expanded ? 'rotate-180' : ''}`} 
          fill="none" 
          viewBox="0 0 24 24" 
          stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {expanded && (
        <div className="px-4 pb-4">
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <svg className="animate-spin w-6 h-6 text-amber-500" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            </div>
          ) : dailyOutfit ? (
            <div>
              <h3 className="text-white font-medium mb-3">{dailyOutfit.name}</h3>
              
              {/* Items preview */}
              <div className="flex gap-2 mb-3 overflow-x-auto pb-2">
                {dailyOutfit.itemDetails?.map((item: WardrobeItem) => (
                  <div key={item.id} className="flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden bg-stone-700">
                    <img src={item.image_url} alt="" className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>

              <p className="text-stone-400 text-sm mb-3">{dailyOutfit.explanation}</p>

              <button
                onClick={() => setCurrentScreen('outfit')}
                className="w-full py-2 bg-amber-500/20 hover:bg-amber-500/30 text-amber-400 font-medium rounded-xl transition-colors text-sm"
              >
                See More Options
              </button>
            </div>
          ) : (
            <div className="text-center py-4">
              <p className="text-stone-400 text-sm">Couldn't generate outfit</p>
              <button
                onClick={generateDailyOutfit}
                className="mt-2 text-amber-500 text-sm font-medium"
              >
                Try Again
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default DailyOutfitWidget;
