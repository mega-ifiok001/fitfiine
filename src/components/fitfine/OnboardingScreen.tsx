import React, { useState } from 'react';
import { useFitFine } from '@/contexts/FitFineContext';

const slides = [
  {
    title: 'Your Personal Stylist',
    description: 'FitFine uses AI to help you create perfect outfits from your own wardrobe',
    icon: (
      <svg className="w-24 h-24 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456zM16.894 20.567L16.5 21.75l-.394-1.183a2.25 2.25 0 00-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 001.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 001.423 1.423l1.183.394-1.183.394a2.25 2.25 0 00-1.423 1.423z" />
      </svg>
    )
  },
  {
    title: 'Build Your Wardrobe',
    description: 'Upload photos of your clothes and let AI categorize them automatically',
    icon: (
      <svg className="w-24 h-24 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
      </svg>
    )
  },
  {
    title: 'Get Smart Suggestions',
    description: 'Tell us the occasion, weather, and mood — we\'ll create the perfect outfit',
    icon: (
      <svg className="w-24 h-24 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
      </svg>
    )
  }
];

const OnboardingScreen: React.FC = () => {
  const { setCurrentScreen } = useFitFine();
  const [currentSlide, setCurrentSlide] = useState(0);

  const nextSlide = () => {
    if (currentSlide < slides.length - 1) {
      setCurrentSlide(prev => prev + 1);
    } else {
      setCurrentScreen('auth');
    }
  };

  const skipToAuth = () => {
    setCurrentScreen('auth');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-stone-900 via-stone-800 to-stone-900 flex flex-col">
      {/* Skip button */}
      <div className="flex justify-end p-6">
        <button 
          onClick={skipToAuth}
          className="text-stone-400 text-sm font-medium hover:text-white transition-colors"
        >
          Skip
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 flex flex-col items-center justify-center px-8">
        {/* Logo */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white tracking-tight">
            Fit<span className="text-amber-500">Fine</span>
          </h1>
        </div>

        {/* Slide content */}
        <div className="text-center max-w-sm">
          <div className="mb-8 flex justify-center">
            {slides[currentSlide].icon}
          </div>
          <h2 className="text-2xl font-bold text-white mb-4">
            {slides[currentSlide].title}
          </h2>
          <p className="text-stone-400 text-lg leading-relaxed">
            {slides[currentSlide].description}
          </p>
        </div>

        {/* Dots indicator */}
        <div className="flex gap-2 mt-12">
          {slides.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentSlide(index)}
              className={`w-2 h-2 rounded-full transition-all duration-300 ${
                index === currentSlide 
                  ? 'w-8 bg-amber-500' 
                  : 'bg-stone-600 hover:bg-stone-500'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Bottom button */}
      <div className="p-8">
        <button
          onClick={nextSlide}
          className="w-full py-4 bg-amber-500 hover:bg-amber-400 text-stone-900 font-semibold rounded-2xl transition-all duration-200 active:scale-[0.98]"
        >
          {currentSlide < slides.length - 1 ? 'Next' : 'Get Started'}
        </button>
      </div>
    </div>
  );
};

export default OnboardingScreen;
