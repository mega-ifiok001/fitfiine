import React, { useState } from 'react';
import { useFitFine } from '@/contexts/FitFineContext';
import { supabase } from '@/lib/supabase';
import { Outfit, WardrobeItem } from '@/types';

const occasions = [
  { id: 'casual', label: 'Casual', icon: '☕' },
  { id: 'work', label: 'Work', icon: '💼' },
  { id: 'date', label: 'Date', icon: '💕' },
  { id: 'party', label: 'Party', icon: '🎉' },
  { id: 'wedding', label: 'Wedding', icon: '💒' },
  { id: 'gym', label: 'Gym', icon: '💪' }
];

const weatherOptions = [
  { id: 'hot', label: 'Hot', icon: '☀️' },
  { id: 'warm', label: 'Warm', icon: '🌤️' },
  { id: 'cold', label: 'Cold', icon: '❄️' },
  { id: 'rainy', label: 'Rainy', icon: '🌧️' }
];

const styleOptions = [
  { id: 'simple', label: 'Simple' },
  { id: 'classy', label: 'Classy' },
  { id: 'bold', label: 'Bold' },
  { id: 'sporty', label: 'Sporty' },
  { id: 'elegant', label: 'Elegant' },
  { id: 'streetwear', label: 'Streetwear' }
];

const OutfitScreen: React.FC = () => {
  const { wardrobeItems, user, dailyGenerationsLeft, generatedOutfits, setGeneratedOutfits, refreshWardrobe } = useFitFine();
  const [selectedOccasion, setSelectedOccasion] = useState('');
  const [selectedWeather, setSelectedWeather] = useState('');
  const [selectedStyle, setSelectedStyle] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentOutfitIndex, setCurrentOutfitIndex] = useState(0);
  const [excludedItems, setExcludedItems] = useState<string[]>([]);
  const [error, setError] = useState('');

  const generateOutfits = async () => {
    if (!selectedOccasion || !selectedWeather || !selectedStyle) {
      setError('Please select all options');
      return;
    }

    if (wardrobeItems.length < 3) {
      setError('Add more items to your wardrobe first');
      return;
    }

    if (dailyGenerationsLeft <= 0) {
      setError('Daily limit reached. Upgrade to Premium for unlimited generations!');
      return;
    }

    setIsGenerating(true);
    setError('');

    try {
      const { data, error } = await supabase.functions.invoke('generate-outfit', {
        body: {
          wardrobeItems,
          occasion: selectedOccasion,
          weather: selectedWeather,
          style: selectedStyle,
          excludeItemIds: excludedItems
        }
      });

      if (error) throw error;

      if (data.success && data.outfits) {
        setGeneratedOutfits(data.outfits);
        setCurrentOutfitIndex(0);
      } else {
        throw new Error(data.error || 'Failed to generate outfits');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to generate outfits');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDontHaveThis = async (itemId: string) => {
    setExcludedItems(prev => [...prev, itemId]);
    
    // Regenerate with excluded item
    setIsGenerating(true);
    try {
      const { data, error } = await supabase.functions.invoke('generate-outfit', {
        body: {
          wardrobeItems,
          occasion: selectedOccasion,
          weather: selectedWeather,
          style: selectedStyle,
          excludeItemIds: [...excludedItems, itemId]
        }
      });

      if (error) throw error;

      if (data.success && data.outfits) {
        setGeneratedOutfits(data.outfits);
        setCurrentOutfitIndex(0);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to regenerate');
    } finally {
      setIsGenerating(false);
    }
  };

  const saveOutfit = async (outfit: Outfit, liked: boolean) => {
    if (!user) return;

    try {
      await supabase.from('saved_outfits').insert({
        user_id: user.id,
        name: outfit.name,
        items: outfit.items,
        occasion: selectedOccasion,
        weather: selectedWeather,
        style: selectedStyle,
        ai_explanation: outfit.explanation,
        is_liked: liked
      });

      await supabase.from('style_history').insert({
        user_id: user.id,
        action: liked ? 'liked' : 'disliked'
      });

      // Move to next outfit
      if (currentOutfitIndex < generatedOutfits.length - 1) {
        setCurrentOutfitIndex(prev => prev + 1);
      }
    } catch (err) {
      console.error('Failed to save outfit', err);
    }
  };

  const currentOutfit = generatedOutfits[currentOutfitIndex];

  return (
    <div className="min-h-screen bg-stone-900 pb-24">
      {/* Header */}
      <div className="px-6 pt-12 pb-6">
        <h1 className="text-2xl font-bold text-white mb-2">AI Outfit Generator</h1>
        <p className="text-stone-400">
          {dailyGenerationsLeft} generations left today
        </p>
      </div>

      {/* Selection form */}
      {generatedOutfits.length === 0 && (
        <div className="px-6">
          {/* Occasion */}
          <div className="mb-6">
            <h3 className="text-white font-medium mb-3">What's the occasion?</h3>
            <div className="grid grid-cols-3 gap-3">
              {occasions.map((occ) => (
                <button
                  key={occ.id}
                  onClick={() => setSelectedOccasion(occ.id)}
                  className={`p-4 rounded-xl flex flex-col items-center gap-2 transition-all duration-200 ${
                    selectedOccasion === occ.id
                      ? 'bg-amber-500 text-stone-900'
                      : 'bg-stone-800 text-stone-300 hover:bg-stone-700'
                  }`}
                >
                  <span className="text-2xl">{occ.icon}</span>
                  <span className="text-sm font-medium">{occ.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Weather */}
          <div className="mb-6">
            <h3 className="text-white font-medium mb-3">What's the weather?</h3>
            <div className="grid grid-cols-4 gap-3">
              {weatherOptions.map((w) => (
                <button
                  key={w.id}
                  onClick={() => setSelectedWeather(w.id)}
                  className={`p-4 rounded-xl flex flex-col items-center gap-2 transition-all duration-200 ${
                    selectedWeather === w.id
                      ? 'bg-amber-500 text-stone-900'
                      : 'bg-stone-800 text-stone-300 hover:bg-stone-700'
                  }`}
                >
                  <span className="text-xl">{w.icon}</span>
                  <span className="text-xs font-medium">{w.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Style */}
          <div className="mb-6">
            <h3 className="text-white font-medium mb-3">What's your mood?</h3>
            <div className="flex flex-wrap gap-2">
              {styleOptions.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setSelectedStyle(s.id)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                    selectedStyle === s.id
                      ? 'bg-amber-500 text-stone-900'
                      : 'bg-stone-800 text-stone-300 hover:bg-stone-700'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* Error */}
          {error && (
            <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl">
              <p className="text-red-400 text-sm">{error}</p>
            </div>
          )}

          {/* Generate button */}
          <button
            onClick={generateOutfits}
            disabled={isGenerating || !selectedOccasion || !selectedWeather || !selectedStyle}
            className="w-full py-4 bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-stone-900 font-semibold rounded-xl flex items-center justify-center gap-2 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isGenerating ? (
              <>
                <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Creating your perfect outfit...
              </>
            ) : (
              <>
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" />
                </svg>
                Generate Outfit
              </>
            )}
          </button>
        </div>
      )}

      {/* Generated outfits */}
      {generatedOutfits.length > 0 && currentOutfit && (
        <div className="px-6">
          {/* Outfit navigation */}
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={() => {
                setGeneratedOutfits([]);
                setExcludedItems([]);
              }}
              className="text-stone-400 hover:text-white transition-colors flex items-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              New Search
            </button>
            <div className="flex gap-2">
              {generatedOutfits.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrentOutfitIndex(i)}
                  className={`w-2 h-2 rounded-full transition-all ${
                    i === currentOutfitIndex ? 'w-6 bg-amber-500' : 'bg-stone-700'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Outfit card */}
          <div className="bg-stone-800 rounded-2xl overflow-hidden mb-6">
            <div className="p-4 border-b border-stone-700">
              <h2 className="text-xl font-bold text-white">{currentOutfit.name}</h2>
              <div className="flex gap-2 mt-2">
                <span className="px-2 py-1 bg-amber-500/20 rounded-full text-amber-400 text-xs capitalize">
                  {selectedOccasion}
                </span>
                <span className="px-2 py-1 bg-blue-500/20 rounded-full text-blue-400 text-xs capitalize">
                  {selectedWeather}
                </span>
                <span className="px-2 py-1 bg-purple-500/20 rounded-full text-purple-400 text-xs capitalize">
                  {selectedStyle}
                </span>
              </div>
            </div>

            {/* Items grid */}
            <div className="p-4">
              <div className="grid grid-cols-2 gap-3 mb-4">
                {currentOutfit.itemDetails?.map((item: WardrobeItem) => (
                  <div key={item.id} className="relative group">
                    <div className="aspect-square rounded-xl overflow-hidden bg-stone-700">
                      <img
                        src={item.image_url}
                        alt={item.ai_detected_type || item.category}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <p className="text-stone-400 text-xs mt-1 capitalize truncate">
                      {item.ai_detected_type || item.category}
                    </p>
                    <button
                      onClick={() => handleDontHaveThis(item.id)}
                      className="absolute top-2 right-2 px-2 py-1 bg-stone-900/80 rounded-lg text-xs text-stone-300 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      Don't have this
                    </button>
                  </div>
                ))}
              </div>

              {/* Explanation */}
              <div className="bg-stone-700/50 rounded-xl p-4">
                <h4 className="text-amber-500 font-medium mb-2 flex items-center gap-2">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                  </svg>
                  Why this works
                </h4>
                <p className="text-stone-300 text-sm">{currentOutfit.explanation}</p>
                {currentOutfit.styling_tips && (
                  <p className="text-stone-400 text-sm mt-2 italic">{currentOutfit.styling_tips}</p>
                )}
              </div>

              {/* Missing items */}
              {currentOutfit.missing_items && currentOutfit.missing_items.length > 0 && (
                <div className="mt-4 p-4 bg-amber-500/10 border border-amber-500/20 rounded-xl">
                  <h4 className="text-amber-400 font-medium mb-2">Consider adding:</h4>
                  <ul className="text-stone-300 text-sm space-y-1">
                    {currentOutfit.missing_items.map((item, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="text-amber-500">•</span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex gap-4">
            <button
              onClick={() => saveOutfit(currentOutfit, false)}
              className="flex-1 py-4 bg-stone-800 hover:bg-stone-700 text-white font-semibold rounded-xl flex items-center justify-center gap-2 transition-colors"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Not for me
            </button>
            <button
              onClick={() => saveOutfit(currentOutfit, true)}
              className="flex-1 py-4 bg-amber-500 hover:bg-amber-400 text-stone-900 font-semibold rounded-xl flex items-center justify-center gap-2 transition-colors"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
              Love it!
            </button>
          </div>
        </div>
      )}

      {/* Loading overlay */}
      {isGenerating && generatedOutfits.length > 0 && (
        <div className="fixed inset-0 bg-stone-900/80 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="text-center">
            <svg className="animate-spin w-12 h-12 text-amber-500 mx-auto mb-4" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <p className="text-white font-medium">Finding alternatives...</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default OutfitScreen;
