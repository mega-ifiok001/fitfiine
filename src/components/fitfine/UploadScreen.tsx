import React, { useState, useRef } from 'react';
import { useFitFine } from '@/contexts/FitFineContext';
import { supabase } from '@/lib/supabase';

const categories = [
  { id: 'top', label: 'Top', icon: '👕' },
  { id: 'bottom', label: 'Bottom', icon: '👖' },
  { id: 'dress', label: 'Dress', icon: '👗' },
  { id: 'shoes', label: 'Shoes', icon: '👟' },
  { id: 'outerwear', label: 'Outerwear', icon: '🧥' },
  { id: 'accessories', label: 'Accessories', icon: '👜' }
];

const UploadScreen: React.FC = () => {
  const { user, setCurrentScreen, refreshWardrobe } = useFitFine();
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState<any>(null);
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        setSelectedImage(e.target?.result as string);
      };
      reader.readAsDataURL(file);
      setAiAnalysis(null);
      setError('');
    }
  };

  const analyzeImage = async () => {
    if (!selectedImage) return;
    
    setIsAnalyzing(true);
    setError('');
    
    try {
      const { data, error } = await supabase.functions.invoke('analyze-clothing', {
        body: { imageUrl: selectedImage }
      });

      if (error) throw error;
      
      if (data.success && data.analysis) {
        setAiAnalysis(data.analysis);
        setSelectedCategory(data.analysis.category);
      } else {
        throw new Error(data.error || 'Failed to analyze image');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to analyze image');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const uploadToWardrobe = async () => {
    if (!selectedFile || !selectedCategory || !user) return;
    
    setIsUploading(true);
    setError('');
    
    try {
      // Upload image to storage
      const fileExt = selectedFile.name.split('.').pop();
      const fileName = `${user.id}/${Date.now()}.${fileExt}`;
      
      const { error: uploadError } = await supabase.storage
        .from('wardrobe-images')
        .upload(fileName, selectedFile);
      
      if (uploadError) throw uploadError;
      
      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('wardrobe-images')
        .getPublicUrl(fileName);
      
      // Save to database
      const { error: dbError } = await supabase
        .from('wardrobe_items')
        .insert({
          user_id: user.id,
          image_url: publicUrl,
          category: selectedCategory,
          color: aiAnalysis?.color,
          occasion: aiAnalysis?.occasions || [],
          season: aiAnalysis?.seasons || [],
          ai_detected_type: aiAnalysis?.type,
          ai_detected_color: aiAnalysis?.color,
          ai_detected_style: aiAnalysis?.style
        });
      
      if (dbError) throw dbError;
      
      await refreshWardrobe();
      setCurrentScreen('wardrobe');
    } catch (err: any) {
      setError(err.message || 'Failed to upload item');
    } finally {
      setIsUploading(false);
    }
  };

  const resetUpload = () => {
    setSelectedImage(null);
    setSelectedFile(null);
    setSelectedCategory('');
    setAiAnalysis(null);
    setError('');
  };

  return (
    <div className="min-h-screen bg-stone-900 pb-24">
      {/* Header */}
      <div className="px-6 pt-12 pb-6">
        <div className="flex items-center gap-4 mb-6">
          <button
            onClick={() => setCurrentScreen('wardrobe')}
            className="w-10 h-10 rounded-full bg-stone-800 flex items-center justify-center text-white"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <h1 className="text-2xl font-bold text-white">Add to Wardrobe</h1>
        </div>
      </div>

      <div className="px-6">
        {/* Upload area */}
        {!selectedImage ? (
          <div className="mb-8">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileSelect}
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="w-full aspect-square bg-stone-800 border-2 border-dashed border-stone-700 rounded-2xl flex flex-col items-center justify-center hover:border-amber-500 transition-colors"
            >
              <div className="w-16 h-16 rounded-full bg-amber-500/20 flex items-center justify-center mb-4">
                <svg className="w-8 h-8 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
                </svg>
              </div>
              <p className="text-white font-medium mb-1">Upload Photo</p>
              <p className="text-stone-500 text-sm">Tap to select an image</p>
            </button>
          </div>
        ) : (
          <div className="mb-6">
            <div className="relative aspect-square rounded-2xl overflow-hidden bg-stone-800 mb-4">
              <img
                src={selectedImage}
                alt="Selected clothing"
                className="w-full h-full object-cover"
              />
              <button
                onClick={resetUpload}
                className="absolute top-3 right-3 w-10 h-10 rounded-full bg-stone-900/80 flex items-center justify-center text-white"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* AI Analysis button */}
            {!aiAnalysis && (
              <button
                onClick={analyzeImage}
                disabled={isAnalyzing}
                className="w-full py-4 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white font-semibold rounded-xl flex items-center justify-center gap-2 transition-all duration-200 disabled:opacity-50"
              >
                {isAnalyzing ? (
                  <>
                    <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Analyzing with AI...
                  </>
                ) : (
                  <>
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" />
                    </svg>
                    Analyze with AI
                  </>
                )}
              </button>
            )}

            {/* AI Analysis results */}
            {aiAnalysis && (
              <div className="bg-gradient-to-br from-violet-600/20 to-purple-600/20 border border-violet-500/30 rounded-2xl p-4 mb-6">
                <div className="flex items-center gap-2 mb-3">
                  <svg className="w-5 h-5 text-violet-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" />
                  </svg>
                  <span className="text-violet-400 font-medium">AI Analysis</span>
                </div>
                <div className="space-y-2 text-sm">
                  <p className="text-white"><span className="text-stone-400">Type:</span> {aiAnalysis.type}</p>
                  <p className="text-white"><span className="text-stone-400">Color:</span> {aiAnalysis.color}</p>
                  <p className="text-white"><span className="text-stone-400">Style:</span> {aiAnalysis.style}</p>
                  {aiAnalysis.description && (
                    <p className="text-stone-400 text-xs mt-2">{aiAnalysis.description}</p>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Category selection */}
        {selectedImage && (
          <div className="mb-6">
            <h3 className="text-white font-medium mb-3">Select Category</h3>
            <div className="grid grid-cols-3 gap-3">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`p-4 rounded-xl flex flex-col items-center gap-2 transition-all duration-200 ${
                    selectedCategory === cat.id
                      ? 'bg-amber-500 text-stone-900'
                      : 'bg-stone-800 text-stone-300 hover:bg-stone-700'
                  }`}
                >
                  <span className="text-2xl">{cat.icon}</span>
                  <span className="text-sm font-medium">{cat.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Error message */}
        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl">
            <p className="text-red-400 text-sm">{error}</p>
          </div>
        )}

        {/* Upload button */}
        {selectedImage && selectedCategory && (
          <button
            onClick={uploadToWardrobe}
            disabled={isUploading}
            className="w-full py-4 bg-amber-500 hover:bg-amber-400 text-stone-900 font-semibold rounded-xl flex items-center justify-center gap-2 transition-all duration-200 disabled:opacity-50"
          >
            {isUploading ? (
              <>
                <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Adding to Wardrobe...
              </>
            ) : (
              <>
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Add to Wardrobe
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
};

export default UploadScreen;
