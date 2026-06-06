'use client';
import { Search, RotateCcw, Heart, Film, Sparkles } from 'lucide-react';

export default function UIOverlay({ 
  watchlistCount = 0,
  favoritesCount = 0,
  onSearchOpen,
  onResetOnboarding,
  activeGenre,
  onSelectGenre
}) {
  const genresList = ['Action', 'Sci-Fi', 'Drama', 'Comedy', 'Horror', 'Romance', 'Thriller', 'Animation'];

  return (
    <header className="fixed top-0 inset-x-0 bg-gradient-to-b from-zinc-950/90 to-transparent z-40 backdrop-blur-sm border-b border-white/5 px-6 sm:px-12 py-4 flex items-center justify-between pointer-events-auto">
      {/* Brand Logo */}
      <div className="flex items-center gap-3">
        <h1 className="text-xl sm:text-2xl font-black tracking-tighter text-white cursor-pointer select-none">
          CINE<span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-500">MATRIX</span>
        </h1>
        <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 bg-purple-500/10 border border-purple-500/20 text-[9px] font-bold text-purple-400 rounded">
          <Sparkles size={10} /> NEXT-GEN RECS
        </span>
      </div>

      {/* Middle Tab Categories */}
      <div className="hidden lg:flex items-center gap-2 max-w-xl overflow-x-auto no-scrollbar">
        <button
          onClick={() => onSelectGenre('Recommended')}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition border ${
            activeGenre === 'Recommended'
              ? 'bg-gradient-to-r from-pink-500 to-purple-600 border-transparent text-white shadow-[0_0_15px_rgba(236,72,153,0.35)]'
              : 'bg-transparent border-transparent text-zinc-400 hover:text-white'
          }`}
        >
          For You
        </button>
        {genresList.map(g => (
          <button
            key={g}
            onClick={() => onSelectGenre(g)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition border ${
              activeGenre === g
                ? 'bg-purple-600/20 border-purple-500/30 text-purple-300'
                : 'bg-transparent border-transparent text-zinc-400 hover:text-white'
            }`}
          >
            {g}
          </button>
        ))}
      </div>

      {/* Right Side Control Bar */}
      <div className="flex items-center gap-3">
        {/* Real-time Search Autocomplete Button */}
        <button
          onClick={onSearchOpen}
          className="p-2.5 bg-zinc-900/60 hover:bg-zinc-800 border border-zinc-800/80 hover:border-zinc-700/60 rounded-xl text-zinc-300 hover:text-white transition flex items-center gap-1.5 text-xs font-semibold"
          title="Search Movies"
        >
          <Search size={14} />
          <span className="hidden md:inline">Search</span>
        </button>

        {/* Watchlist Counter */}
        <button
          onClick={() => onSelectGenre('Watchlist')}
          className={`p-2.5 rounded-xl border transition flex items-center gap-1.5 text-xs font-semibold ${
            activeGenre === 'Watchlist'
              ? 'bg-purple-950/20 border-purple-500/40 text-purple-300'
              : 'bg-zinc-900/60 border-zinc-800/80 text-zinc-300 hover:text-white'
          }`}
          title="Watchlist"
        >
          <Film size={14} />
          <span className="hidden md:inline">Watchlist</span>
          {watchlistCount > 0 && (
            <span className="px-1.5 py-0.5 bg-purple-600 text-white rounded-full text-[9px] font-extrabold animate-pulse">
              {watchlistCount}
            </span>
          )}
        </button>

        {/* Reset / Recalibrate Preferences */}
        <button
          onClick={onResetOnboarding}
          className="p-2.5 bg-zinc-900/60 hover:bg-red-950/20 border border-zinc-800/80 hover:border-red-900/30 rounded-xl text-zinc-300 hover:text-red-400 transition flex items-center gap-1.5 text-xs font-semibold"
          title="Recalibrate Preferences"
        >
          <RotateCcw size={14} />
          <span className="hidden md:inline">Reset</span>
        </button>
      </div>
    </header>
  );
}
