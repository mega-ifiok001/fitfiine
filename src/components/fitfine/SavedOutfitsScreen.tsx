import React, { useState, useEffect } from 'react';
import { useFitFine } from '@/contexts/FitFineContext';
import { supabase } from '@/lib/supabase';
import { SavedOutfit, WardrobeItem } from '@/types';

const SavedOutfitsScreen: React.FC = () => {
  const { user, wardrobeItems, setCurrentScreen } = useFitFine();
  const [savedOutfits, setSavedOutfits] = useState<SavedOutfit[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOutfit, setSelectedOutfit] = useState<SavedOutfit | null>(null);

  useEffect(() => {
    if (user) {
      fetchSavedOutfits();
    }
  }, [user]);

  const fetchSavedOutfits = async () => {
    if (!user) return;
    
    setLoading(true);
    const { data, error } = await supabase
      .from('saved_outfits')
      .select('*')
      .eq('user_id', user.id)
      .eq('is_liked', true)
      .order('created_at', { ascending: false });
    
    if (data && !error) {
      setSavedOutfits(data);
    }
    setLoading(false);
  };

  const deleteOutfit = async (outfitId: string) => {
    if (!confirm('Remove this outfit from saved?')) return;
    
    await supabase
      .from('saved_outfits')
      .delete()
      .eq('id', outfitId);
    
    setSavedOutfits(prev => prev.filter(o => o.id !== outfitId));
    setSelectedOutfit(null);
  };

  const getItemsForOutfit = (outfit: SavedOutfit): WardrobeItem[] => {
    const itemIds = outfit.items as string[];
    return itemIds.map(id => wardrobeItems.find(item => item.id === id)).filter(Boolean) as WardrobeItem[];
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-stone-900 flex items-center justify-center">
        <svg className="animate-spin w-8 h-8 text-amber-500" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-900 pb-24">
      {/* Header */}
      <div className="px-6 pt-12 pb-6">
        <div className="flex items-center gap-4 mb-6">
          <button
            onClick={() => setCurrentScreen('profile')}
            className="w-10 h-10 rounded-full bg-stone-800 flex items-center justify-center text-white"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <h1 className="text-2xl font-bold text-white">Saved Outfits</h1>
        </div>
      </div>

      <div className="px-6">
        {savedOutfits.length > 0 ? (
          <div className="space-y-4">
            {savedOutfits.map((outfit) => {
              const items = getItemsForOutfit(outfit);
              return (
                <button
                  key={outfit.id}
                  onClick={() => setSelectedOutfit(outfit)}
                  className="w-full bg-stone-800 rounded-2xl p-4 text-left hover:bg-stone-750 transition-colors"
                >
                  <div className="flex items-start gap-4">
                    {/* Preview images */}
                    <div className="grid grid-cols-2 gap-1 w-20 flex-shrink-0">
                      {items.slice(0, 4).map((item, i) => (
                        <div key={i} className="aspect-square rounded-lg overflow-hidden bg-stone-700">
                          <img src={item.image_url} alt="" className="w-full h-full object-cover" />
                        </div>
                      ))}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <h3 className="text-white font-medium truncate">
                        {outfit.name || 'Outfit'}
                      </h3>
                      <div className="flex gap-2 mt-1 flex-wrap">
                        {outfit.occasion && (
                          <span className="px-2 py-0.5 bg-amber-500/20 rounded-full text-amber-400 text-xs capitalize">
                            {outfit.occasion}
                          </span>
                        )}
                        {outfit.style && (
                          <span className="px-2 py-0.5 bg-purple-500/20 rounded-full text-purple-400 text-xs capitalize">
                            {outfit.style}
                          </span>
                        )}
                      </div>
                      <p className="text-stone-500 text-xs mt-2">
                        {new Date(outfit.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    
                    <svg className="w-5 h-5 text-stone-600 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-16">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-stone-800 flex items-center justify-center">
              <svg className="w-8 h-8 text-stone-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
            </div>
            <h3 className="text-white font-semibold mb-2">No saved outfits yet</h3>
            <p className="text-stone-500 text-sm mb-4">
              Generate outfits and save your favorites
            </p>
            <button
              onClick={() => setCurrentScreen('outfit')}
              className="px-6 py-3 bg-amber-500 hover:bg-amber-400 text-stone-900 font-semibold rounded-xl transition-colors"
            >
              Generate Outfit
            </button>
          </div>
        )}
      </div>

      {/* Outfit Detail Modal */}
      {selectedOutfit && (
        <div className="fixed inset-0 z-50 bg-stone-900/95 backdrop-blur-sm overflow-y-auto">
          <div className="min-h-full p-6">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <button
                onClick={() => setSelectedOutfit(null)}
                className="w-10 h-10 rounded-full bg-stone-800 flex items-center justify-center text-white"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
              <button
                onClick={() => deleteOutfit(selectedOutfit.id)}
                className="w-10 h-10 rounded-full bg-red-500/20 flex items-center justify-center text-red-400"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>

            <h2 className="text-xl font-bold text-white mb-2">
              {selectedOutfit.name || 'Saved Outfit'}
            </h2>
            
            <div className="flex gap-2 mb-6">
              {selectedOutfit.occasion && (
                <span className="px-3 py-1 bg-amber-500/20 rounded-full text-amber-400 text-sm capitalize">
                  {selectedOutfit.occasion}
                </span>
              )}
              {selectedOutfit.weather && (
                <span className="px-3 py-1 bg-blue-500/20 rounded-full text-blue-400 text-sm capitalize">
                  {selectedOutfit.weather}
                </span>
              )}
              {selectedOutfit.style && (
                <span className="px-3 py-1 bg-purple-500/20 rounded-full text-purple-400 text-sm capitalize">
                  {selectedOutfit.style}
                </span>
              )}
            </div>

            {/* Items */}
            <div className="grid grid-cols-2 gap-3 mb-6">
              {getItemsForOutfit(selectedOutfit).map((item) => (
                <div key={item.id} className="bg-stone-800 rounded-xl overflow-hidden">
                  <div className="aspect-square">
                    <img src={item.image_url} alt="" className="w-full h-full object-cover" />
                  </div>
                  <div className="p-3">
                    <p className="text-white text-sm font-medium capitalize truncate">
                      {item.ai_detected_type || item.category}
                    </p>
                    <p className="text-stone-500 text-xs capitalize">{item.ai_detected_color}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Explanation */}
            {selectedOutfit.ai_explanation && (
              <div className="bg-stone-800 rounded-xl p-4">
                <h4 className="text-amber-500 font-medium mb-2 flex items-center gap-2">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                  </svg>
                  Why this works
                </h4>
                <p className="text-stone-300 text-sm">{selectedOutfit.ai_explanation}</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default SavedOutfitsScreen;
