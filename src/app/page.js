'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { genres, movies } from '@/data/movies';
import { Star, Clock, Calendar, Sparkles, Smile, ArrowRight, ArrowLeft } from 'lucide-react';

export default function LandingPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  
  // Onboarding parameters
  const [selectedGenres, setSelectedGenres] = useState([]);
  const [selectedMood, setSelectedMood] = useState('Thoughtful');
  const [maxRuntime, setMaxRuntime] = useState(180);
  const [eraPreference, setEraPreference] = useState('Recent');
  const [ratingThreshold, setRatingThreshold] = useState(7.0);
  const [userRatings, setUserRatings] = useState({});

  const toggleGenre = (genre) => {
    setSelectedGenres(prev => 
      prev.includes(genre) ? prev.filter(g => g !== genre) : [...prev, genre]
    );
  };

  const handleRate = (movieId, rating) => {
    setUserRatings(prev => ({ ...prev, [movieId]: rating }));
  };

  const handleNext = () => {
    if (step < 4) {
      setStep(prev => prev + 1);
    } else {
      // Save full preference profiles
      const preferences = {
        genres: selectedGenres,
        mood: selectedMood,
        runtime: maxRuntime,
        era: eraPreference,
        ratingThreshold
      };
      
      try {
        localStorage.setItem('cineMatrixPreferences', JSON.stringify(preferences));
        localStorage.setItem('cineMatrixRatings', JSON.stringify(userRatings));
      } catch(e) {}
      
      router.push(`/discover`);
    }
  };

  const handleBack = () => {
    if (step > 1) setStep(prev => prev - 1);
  };

  // Get matching movies to bootstrap ratings
  const topMoviesToRate = movies
    .filter(m => selectedGenres.includes(m.genre))
    .slice(0, 6);

  const stepsInfo = [
    { title: "Your Genres", desc: "Select the genres you are in the mood for" },
    { title: "Your Vibe & Era", desc: "Configure movie mood and release dates" },
    { title: "Limits & Quality", desc: "Refine watch runtime and rating minimums" },
    { title: "Bootstrap Ratings", desc: "Rate a few movies to build collaborative filtering profiles" }
  ];

  return (
    <main className="min-h-screen bg-black text-white flex flex-col items-center justify-center p-6 selection:bg-purple-500/30 overflow-x-hidden relative">
      
      {/* Cinematic Background Glows */}
      <div className="absolute inset-0 z-0 overflow-hidden opacity-30 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-600 rounded-full mix-blend-screen filter blur-[128px] animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-600 rounded-full mix-blend-screen filter blur-[128px] animate-pulse" style={{ animationDelay: '2.5s' }} />
      </div>

      {/* Header Indicator */}
      <div className="z-10 w-full max-w-3xl flex flex-col items-center mb-8">
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-2 mb-2"
        >
          <span className="w-1.5 h-6 rounded-full bg-gradient-to-b from-purple-400 to-pink-500" />
          <h1 className="text-4xl font-black tracking-tighter">
            CINE<span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-500">MATRIX</span>
          </h1>
        </motion.div>
        
        {/* Step Progress Bar */}
        <div className="flex items-center gap-1.5 mt-4 w-64">
          {[1, 2, 3, 4].map(s => (
            <div 
              key={s} 
              className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${
                s <= step ? 'bg-purple-500 shadow-[0_0_8px_rgba(168,85,247,0.5)]' : 'bg-zinc-800'
              }`}
            />
          ))}
        </div>
        <p className="text-[10px] uppercase font-bold tracking-widest text-zinc-500 mt-2">
          Step {step} of 4: {stepsInfo[step - 1].title}
        </p>
      </div>

      {/* Onboarding Wizard Cards */}
      <div className="z-10 w-full max-w-3xl min-h-[380px] bg-zinc-950/65 border border-purple-500/10 rounded-3xl p-6 sm:p-10 backdrop-blur-xl shadow-2xl flex flex-col justify-between">
        
        <AnimatePresence mode="wait">
          {/* STEP 1: Genres */}
          {step === 1 && (
            <motion.div 
              key="step1"
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
              className="flex flex-col items-center w-full text-center"
            >
              <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight mb-2 flex items-center gap-2">
                <Sparkles className="text-purple-400" size={20} /> Select your favorite genres
              </h2>
              <p className="text-xs sm:text-sm text-zinc-400 mb-8 max-w-md">
                We'll use these to customize your 3D curved movie wall layouts.
              </p>
              
              <div className="flex flex-wrap justify-center gap-3 mb-8">
                {genres.map(genre => {
                  const isSelected = selectedGenres.includes(genre);
                  return (
                    <button
                      key={genre}
                      onClick={() => toggleGenre(genre)}
                      className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition border duration-200 ${
                        isSelected
                          ? 'border-purple-500 bg-purple-900/20 text-white shadow-[0_0_12px_rgba(168,85,247,0.25)]'
                          : 'border-zinc-800/80 bg-zinc-900/40 text-zinc-400 hover:bg-zinc-900 hover:text-white'
                      }`}
                    >
                      {genre}
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}

          {/* STEP 2: Mood & Era */}
          {step === 2 && (
            <motion.div 
              key="step2"
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
              className="flex flex-col w-full"
            >
              <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight mb-6 text-center flex items-center justify-center gap-2">
                <Smile className="text-purple-400" size={20} /> Tell us your vibe
              </h2>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
                {/* Mood preference */}
                <div className="flex flex-col gap-3.5">
                  <span className="text-xs font-bold uppercase tracking-wider text-zinc-400">Current Mood</span>
                  <div className="grid grid-cols-2 gap-2">
                    {['Energetic', 'Thoughtful', 'Spooky', 'Romantic'].map(m => (
                      <button
                        key={m}
                        onClick={() => setSelectedMood(m)}
                        className={`py-3 rounded-xl text-xs font-bold border transition duration-200 ${
                          selectedMood === m 
                            ? 'bg-purple-600/10 border-purple-500 text-white' 
                            : 'bg-zinc-900/40 border-zinc-800/60 text-zinc-400 hover:text-white'
                        }`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Release Era */}
                <div className="flex flex-col gap-3.5">
                  <span className="text-xs font-bold uppercase tracking-wider text-zinc-400">Era preference</span>
                  <div className="grid grid-cols-3 gap-2">
                    {['Classic', 'Recent', 'Any'].map(e => (
                      <button
                        key={e}
                        onClick={() => setEraPreference(e)}
                        className={`py-3 rounded-xl text-xs font-bold border transition duration-200 ${
                          eraPreference === e 
                            ? 'bg-purple-600/10 border-purple-500 text-white' 
                            : 'bg-zinc-900/40 border-zinc-800/60 text-zinc-400 hover:text-white'
                        }`}
                      >
                        {e}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* STEP 3: Limits & Quality */}
          {step === 3 && (
            <motion.div 
              key="step3"
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
              className="flex flex-col w-full"
            >
              <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight mb-6 text-center flex items-center justify-center gap-2">
                <Clock className="text-purple-400" size={20} /> Runtime & Quality limits
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
                {/* Max Runtime */}
                <div className="flex flex-col gap-3.5">
                  <span className="text-xs font-bold uppercase tracking-wider text-zinc-400">Max Runtime: {maxRuntime} mins</span>
                  <input
                    type="range"
                    min="90"
                    max="210"
                    step="15"
                    value={maxRuntime}
                    onChange={(e) => setMaxRuntime(Number(e.target.value))}
                    className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-purple-500"
                  />
                  <div className="flex justify-between text-[10px] text-zinc-500">
                    <span>90 min (Quick watch)</span>
                    <span>210 min (Epic scale)</span>
                  </div>
                </div>

                {/* Rating Minimum */}
                <div className="flex flex-col gap-3.5">
                  <span className="text-xs font-bold uppercase tracking-wider text-zinc-400">Min Rating: {ratingThreshold}★</span>
                  <input
                    type="range"
                    min="6.0"
                    max="8.5"
                    step="0.5"
                    value={ratingThreshold}
                    onChange={(e) => setRatingThreshold(Number(e.target.value))}
                    className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-purple-500"
                  />
                  <div className="flex justify-between text-[10px] text-zinc-500">
                    <span>6.0★ (Includes blockbusters)</span>
                    <span>8.5★ (Critics favorite)</span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* STEP 4: Ratings Bootstrap */}
          {step === 4 && (
            <motion.div 
              key="step4"
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
              className="flex flex-col w-full"
            >
              <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight mb-2 text-center flex items-center justify-center gap-2">
                <Calendar className="text-purple-400" size={20} /> Rate these releases
              </h2>
              <p className="text-xs text-zinc-400 mb-6 text-center max-w-md mx-auto">
                Rate at least a few movies you've already watched to configure collaborative recommendations.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mb-6">
                {topMoviesToRate.length > 0 ? topMoviesToRate.map(movie => (
                  <div key={movie.id} className="bg-zinc-900/40 border border-zinc-800/80 p-3 rounded-2xl flex items-center gap-3.5 backdrop-blur-md">
                    <img 
                      src={movie.poster ? `https://images.weserv.nl/?url=${encodeURIComponent(movie.poster)}&w=64&h=96&fit=cover` : 'https://images.weserv.nl/?url=https%3A%2F%2Fvia.placeholder.com%2F64x96'} 
                      alt={movie.title} 
                      className="w-12 h-18 object-cover rounded-lg border border-zinc-800 shrink-0"
                      onError={(e) => { e.target.src = 'https://images.weserv.nl/?url=https%3A%2F%2Fvia.placeholder.com%2F64x96'; }}
                    />
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-xs leading-tight mb-0.5 truncate text-white">{movie.title}</h3>
                      <span className="text-[10px] text-purple-400 mb-1.5 block">{movie.genre}</span>
                      <div className="flex gap-0.5">
                        {[1, 2, 3, 4, 5].map(star => (
                          <button 
                            key={star}
                            onClick={() => handleRate(movie.id, star)}
                            className="focus:outline-none transition-transform hover:scale-120"
                          >
                            <Star 
                              size={14} 
                              className={`${star <= (userRatings[movie.id] || 0) ? 'fill-yellow-400 text-yellow-400' : 'text-zinc-600'}`} 
                            />
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )) : (
                  <p className="text-zinc-500 col-span-3 text-center text-xs py-10">No popular movies found for this selection yet.</p>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Wizard Controls Footer */}
        <div className="flex justify-between items-center border-t border-zinc-900/60 pt-6">
          <button
            onClick={handleBack}
            disabled={step === 1}
            className="px-5 py-2.5 bg-transparent hover:bg-zinc-900 border border-zinc-800 text-zinc-300 font-bold rounded-xl text-xs sm:text-sm transition flex items-center gap-1.5 disabled:opacity-30 disabled:pointer-events-none"
          >
            <ArrowLeft size={16} /> Back
          </button>
          
          <button
            onClick={handleNext}
            disabled={step === 1 && selectedGenres.length === 0}
            className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-500 text-white font-extrabold rounded-xl text-xs sm:text-sm transition flex items-center gap-1.5 shadow-[0_0_20px_rgba(168,85,247,0.3)] disabled:opacity-40 disabled:pointer-events-none"
          >
            {step === 4 ? 'Enter Matrix' : 'Continue'}
            <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </main>
  );
}
