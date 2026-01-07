import React from 'react';
import { useFitFine } from '@/contexts/FitFineContext';
import { supabase } from '@/lib/supabase';

// Demo wardrobe items with generated images
const demoItems = [
  {
    image_url: 'https://d64gsuwffb70l.cloudfront.net/695e51f0197e1b0e95776a72_1767789185015_244c2452.png',
    category: 'top',
    color: 'white',
    occasion: ['casual', 'work'],
    season: ['hot', 'warm'],
    ai_detected_type: 'White T-Shirt',
    ai_detected_color: 'white',
    ai_detected_style: 'casual'
  },
  {
    image_url: 'https://d64gsuwffb70l.cloudfront.net/695e51f0197e1b0e95776a72_1767789184304_f4b20939.jpg',
    category: 'top',
    color: 'white',
    occasion: ['casual'],
    season: ['hot', 'warm'],
    ai_detected_type: 'Cotton Shirt',
    ai_detected_color: 'white',
    ai_detected_style: 'casual'
  },
  {
    image_url: 'https://d64gsuwffb70l.cloudfront.net/695e51f0197e1b0e95776a72_1767789189047_762014bb.png',
    category: 'top',
    color: 'white',
    occasion: ['casual', 'work'],
    season: ['all-season'],
    ai_detected_type: 'Basic Tee',
    ai_detected_color: 'white',
    ai_detected_style: 'minimalist'
  },
  {
    image_url: 'https://d64gsuwffb70l.cloudfront.net/695e51f0197e1b0e95776a72_1767789209386_b69d2e50.png',
    category: 'bottom',
    color: 'blue',
    occasion: ['casual', 'work'],
    season: ['all-season'],
    ai_detected_type: 'Dark Denim Jeans',
    ai_detected_color: 'dark blue',
    ai_detected_style: 'casual'
  },
  {
    image_url: 'https://d64gsuwffb70l.cloudfront.net/695e51f0197e1b0e95776a72_1767789207613_dca095c7.jpg',
    category: 'bottom',
    color: 'blue',
    occasion: ['casual'],
    season: ['all-season'],
    ai_detected_type: 'Classic Jeans',
    ai_detected_color: 'blue',
    ai_detected_style: 'casual'
  },
  {
    image_url: 'https://d64gsuwffb70l.cloudfront.net/695e51f0197e1b0e95776a72_1767789206793_aee2408e.jpg',
    category: 'bottom',
    color: 'navy',
    occasion: ['casual', 'work'],
    season: ['cold', 'warm'],
    ai_detected_type: 'Slim Fit Jeans',
    ai_detected_color: 'navy',
    ai_detected_style: 'modern'
  },
  {
    image_url: 'https://d64gsuwffb70l.cloudfront.net/695e51f0197e1b0e95776a72_1767789227635_280e8b74.png',
    category: 'dress',
    color: 'black',
    occasion: ['party', 'date', 'formal'],
    season: ['all-season'],
    ai_detected_type: 'Elegant Dress',
    ai_detected_color: 'black',
    ai_detected_style: 'elegant'
  },
  {
    image_url: 'https://d64gsuwffb70l.cloudfront.net/695e51f0197e1b0e95776a72_1767789226024_1a2d3d94.jpg',
    category: 'dress',
    color: 'red',
    occasion: ['party', 'date'],
    season: ['warm', 'hot'],
    ai_detected_type: 'Summer Dress',
    ai_detected_color: 'red',
    ai_detected_style: 'feminine'
  },
  {
    image_url: 'https://d64gsuwffb70l.cloudfront.net/695e51f0197e1b0e95776a72_1767789255193_e49a046a.png',
    category: 'shoes',
    color: 'white',
    occasion: ['casual', 'gym'],
    season: ['all-season'],
    ai_detected_type: 'White Sneakers',
    ai_detected_color: 'white',
    ai_detected_style: 'sporty'
  },
  {
    image_url: 'https://d64gsuwffb70l.cloudfront.net/695e51f0197e1b0e95776a72_1767789257619_2246731b.png',
    category: 'shoes',
    color: 'black',
    occasion: ['casual', 'work'],
    season: ['all-season'],
    ai_detected_type: 'Leather Sneakers',
    ai_detected_color: 'black',
    ai_detected_style: 'modern'
  },
  {
    image_url: 'https://d64gsuwffb70l.cloudfront.net/695e51f0197e1b0e95776a72_1767789252500_307a5a6d.jpg',
    category: 'shoes',
    color: 'brown',
    occasion: ['casual', 'work'],
    season: ['all-season'],
    ai_detected_type: 'Classic Sneakers',
    ai_detected_color: 'brown',
    ai_detected_style: 'casual'
  },
  {
    image_url: 'https://d64gsuwffb70l.cloudfront.net/695e51f0197e1b0e95776a72_1767789271588_fa5726af.jpg',
    category: 'outerwear',
    color: 'navy',
    occasion: ['work', 'formal', 'date'],
    season: ['cold', 'warm'],
    ai_detected_type: 'Navy Blazer',
    ai_detected_color: 'navy',
    ai_detected_style: 'formal'
  },
  {
    image_url: 'https://d64gsuwffb70l.cloudfront.net/695e51f0197e1b0e95776a72_1767789277938_7d977305.png',
    category: 'outerwear',
    color: 'black',
    occasion: ['work', 'formal'],
    season: ['cold'],
    ai_detected_type: 'Black Blazer',
    ai_detected_color: 'black',
    ai_detected_style: 'elegant'
  },
  {
    image_url: 'https://d64gsuwffb70l.cloudfront.net/695e51f0197e1b0e95776a72_1767789296765_9a28b53c.jpg',
    category: 'accessories',
    color: 'silver',
    occasion: ['casual', 'work', 'formal'],
    season: ['all-season'],
    ai_detected_type: 'Classic Watch',
    ai_detected_color: 'silver',
    ai_detected_style: 'elegant'
  },
  {
    image_url: 'https://d64gsuwffb70l.cloudfront.net/695e51f0197e1b0e95776a72_1767789300591_d855d7dc.png',
    category: 'accessories',
    color: 'brown',
    occasion: ['casual', 'work'],
    season: ['all-season'],
    ai_detected_type: 'Leather Bag',
    ai_detected_color: 'brown',
    ai_detected_style: 'classic'
  }
];

interface DemoWardrobeProps {
  onClose: () => void;
}

const DemoWardrobe: React.FC<DemoWardrobeProps> = ({ onClose }) => {
  const { user, refreshWardrobe, setCurrentScreen } = useFitFine();
  const [loading, setLoading] = React.useState(false);
  const [progress, setProgress] = React.useState(0);

  const loadDemoWardrobe = async () => {
    if (!user) return;
    
    setLoading(true);
    
    try {
      for (let i = 0; i < demoItems.length; i++) {
        const item = demoItems[i];
        await supabase.from('wardrobe_items').insert({
          user_id: user.id,
          ...item,
          is_favorite: false,
          wear_count: 0
        });
        setProgress(Math.round(((i + 1) / demoItems.length) * 100));
      }
      
      await refreshWardrobe();
      onClose();
      setCurrentScreen('wardrobe');
    } catch (error) {
      console.error('Failed to load demo wardrobe:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-stone-900/95 backdrop-blur-sm flex items-center justify-center p-6">
      <div className="bg-stone-800 rounded-2xl p-6 max-w-sm w-full">
        <div className="text-center mb-6">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-amber-500/20 flex items-center justify-center">
            <svg className="w-8 h-8 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-white mb-2">Load Demo Wardrobe</h2>
          <p className="text-stone-400 text-sm">
            Want to try FitFine with sample clothes? We'll add {demoItems.length} items to get you started!
          </p>
        </div>

        {/* Preview grid */}
        <div className="grid grid-cols-5 gap-2 mb-6">
          {demoItems.slice(0, 10).map((item, i) => (
            <div key={i} className="aspect-square rounded-lg overflow-hidden bg-stone-700">
              <img src={item.image_url} alt="" className="w-full h-full object-cover" />
            </div>
          ))}
        </div>

        {loading ? (
          <div className="mb-4">
            <div className="h-2 bg-stone-700 rounded-full overflow-hidden">
              <div 
                className="h-full bg-amber-500 transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="text-stone-400 text-sm text-center mt-2">Loading... {progress}%</p>
          </div>
        ) : (
          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="flex-1 py-3 bg-stone-700 hover:bg-stone-600 text-white font-medium rounded-xl transition-colors"
            >
              Skip
            </button>
            <button
              onClick={loadDemoWardrobe}
              className="flex-1 py-3 bg-amber-500 hover:bg-amber-400 text-stone-900 font-semibold rounded-xl transition-colors"
            >
              Load Demo
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default DemoWardrobe;
