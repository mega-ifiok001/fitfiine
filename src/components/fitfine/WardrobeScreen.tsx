import React, { useState } from 'react';
import { useFitFine } from '@/contexts/FitFineContext';
import { supabase } from '@/lib/supabase';
import { WardrobeItem } from '@/types';

const categories = [
  { id: 'all', label: 'All' },
  { id: 'top', label: 'Tops' },
  { id: 'bottom', label: 'Bottoms' },
  { id: 'dress', label: 'Dresses' },
  { id: 'shoes', label: 'Shoes' },
  { id: 'outerwear', label: 'Outerwear' },
  { id: 'accessories', label: 'Accessories' }
];

const WardrobeScreen: React.FC = () => {
  const { wardrobeItems, setCurrentScreen, refreshWardrobe, user } = useFitFine();
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedItem, setSelectedItem] = useState<WardrobeItem | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredItems = wardrobeItems.filter(item => {
    const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
    const matchesSearch = !searchQuery || 
      item.ai_detected_type?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.color?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const toggleFavorite = async (item: WardrobeItem) => {
    if (!user) return;
    
    await supabase
      .from('wardrobe_items')
      .update({ is_favorite: !item.is_favorite })
      .eq('id', item.id);
    
    refreshWardrobe();
  };

  const deleteItem = async (item: WardrobeItem) => {
    if (!user || !confirm('Delete this item from your wardrobe?')) return;
    
    await supabase
      .from('wardrobe_items')
      .delete()
      .eq('id', item.id);
    
    setSelectedItem(null);
    refreshWardrobe();
  };

  return (
    <div className="min-h-screen bg-stone-900 pb-24">
      {/* Header */}
      <div className="px-6 pt-12 pb-4">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-white">My Wardrobe</h1>
          <button
            onClick={() => setCurrentScreen('upload')}
            className="w-10 h-10 rounded-full bg-amber-500 flex items-center justify-center text-stone-900"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
          </button>
        </div>

        {/* Search */}
        <div className="relative mb-4">
          <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-stone-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search your wardrobe..."
            className="w-full pl-12 pr-4 py-3 bg-stone-800 border border-stone-700 rounded-xl text-white placeholder-stone-500 focus:outline-none focus:border-amber-500 transition-colors"
          />
        </div>

        {/* Category tabs */}
        <div className="flex gap-2 overflow-x-auto pb-2 -mx-6 px-6 scrollbar-hide">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all duration-200 ${
                selectedCategory === cat.id
                  ? 'bg-amber-500 text-stone-900'
                  : 'bg-stone-800 text-stone-400 hover:bg-stone-700'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Items count */}
      <div className="px-6 py-2">
        <p className="text-stone-500 text-sm">{filteredItems.length} items</p>
      </div>

      {/* Grid */}
      <div className="px-6">
        {filteredItems.length > 0 ? (
          <div className="grid grid-cols-2 gap-3">
            {filteredItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setSelectedItem(item)}
                className="relative group bg-stone-800 rounded-2xl overflow-hidden aspect-square transition-all duration-200 hover:ring-2 hover:ring-amber-500"
              >
                <img
                  src={item.image_url}
                  alt={item.ai_detected_type || item.category}
                  className="w-full h-full object-cover"
                />
                {/* Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-stone-900/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                  <div className="absolute bottom-3 left-3 right-3">
                    <p className="text-white font-medium text-sm capitalize truncate">
                      {item.ai_detected_type || item.category}
                    </p>
                    {item.ai_detected_color && (
                      <p className="text-stone-400 text-xs capitalize">{item.ai_detected_color}</p>
                    )}
                  </div>
                </div>
                {/* Favorite badge */}
                {item.is_favorite && (
                  <div className="absolute top-2 right-2 w-7 h-7 rounded-full bg-amber-500 flex items-center justify-center">
                    <svg className="w-4 h-4 text-stone-900" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M11.645 20.91l-.007-.003-.022-.012a15.247 15.247 0 01-.383-.218 25.18 25.18 0 01-4.244-3.17C4.688 15.36 2.25 12.174 2.25 8.25 2.25 5.322 4.714 3 7.688 3A5.5 5.5 0 0112 5.052 5.5 5.5 0 0116.313 3c2.973 0 5.437 2.322 5.437 5.25 0 3.925-2.438 7.111-4.739 9.256a25.175 25.175 0 01-4.244 3.17 15.247 15.247 0 01-.383.219l-.022.012-.007.004-.003.001a.752.752 0 01-.704 0l-.003-.001z" />
                    </svg>
                  </div>
                )}
              </button>
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-stone-800 flex items-center justify-center">
              <svg className="w-8 h-8 text-stone-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
            </div>
            <h3 className="text-white font-semibold mb-2">No items found</h3>
            <p className="text-stone-500 text-sm mb-4">
              {searchQuery ? 'Try a different search term' : 'Add some clothes to your wardrobe'}
            </p>
            {!searchQuery && (
              <button
                onClick={() => setCurrentScreen('upload')}
                className="px-6 py-3 bg-amber-500 hover:bg-amber-400 text-stone-900 font-semibold rounded-xl transition-colors"
              >
                Add Items
              </button>
            )}
          </div>
        )}
      </div>

      {/* Item Detail Modal */}
      {selectedItem && (
        <div className="fixed inset-0 z-50 bg-stone-900/95 backdrop-blur-sm">
          <div className="h-full flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between p-4">
              <button
                onClick={() => setSelectedItem(null)}
                className="w-10 h-10 rounded-full bg-stone-800 flex items-center justify-center text-white"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
              <div className="flex gap-2">
                <button
                  onClick={() => toggleFavorite(selectedItem)}
                  className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
                    selectedItem.is_favorite ? 'bg-amber-500 text-stone-900' : 'bg-stone-800 text-white'
                  }`}
                >
                  <svg className="w-5 h-5" fill={selectedItem.is_favorite ? 'currentColor' : 'none'} viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                  </svg>
                </button>
                <button
                  onClick={() => deleteItem(selectedItem)}
                  className="w-10 h-10 rounded-full bg-red-500/20 flex items-center justify-center text-red-400"
                >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Image */}
            <div className="flex-1 flex items-center justify-center p-4">
              <img
                src={selectedItem.image_url}
                alt={selectedItem.ai_detected_type || selectedItem.category}
                className="max-w-full max-h-full object-contain rounded-2xl"
              />
            </div>

            {/* Details */}
            <div className="bg-stone-800 rounded-t-3xl p-6">
              <h2 className="text-xl font-bold text-white capitalize mb-2">
                {selectedItem.ai_detected_type || selectedItem.category}
              </h2>
              
              <div className="flex flex-wrap gap-2 mb-4">
                <span className="px-3 py-1 bg-stone-700 rounded-full text-stone-300 text-sm capitalize">
                  {selectedItem.category}
                </span>
                {selectedItem.ai_detected_color && (
                  <span className="px-3 py-1 bg-stone-700 rounded-full text-stone-300 text-sm capitalize">
                    {selectedItem.ai_detected_color}
                  </span>
                )}
                {selectedItem.ai_detected_style && (
                  <span className="px-3 py-1 bg-stone-700 rounded-full text-stone-300 text-sm capitalize">
                    {selectedItem.ai_detected_style}
                  </span>
                )}
              </div>

              {selectedItem.occasion && selectedItem.occasion.length > 0 && (
                <div className="mb-3">
                  <p className="text-stone-500 text-sm mb-2">Occasions</p>
                  <div className="flex flex-wrap gap-2">
                    {selectedItem.occasion.map((occ, i) => (
                      <span key={i} className="px-3 py-1 bg-amber-500/20 rounded-full text-amber-400 text-sm capitalize">
                        {occ}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {selectedItem.season && selectedItem.season.length > 0 && (
                <div>
                  <p className="text-stone-500 text-sm mb-2">Seasons</p>
                  <div className="flex flex-wrap gap-2">
                    {selectedItem.season.map((s, i) => (
                      <span key={i} className="px-3 py-1 bg-emerald-500/20 rounded-full text-emerald-400 text-sm capitalize">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default WardrobeScreen;
