'use client';
import { useState, useEffect, useRef } from 'react';
import { Search, X, Film, User, Star } from 'lucide-react';
import { searchMovies } from '@/services/tmdb';

export default function SearchOverlay({ isOpen, onClose, onSelectMovie }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const inputRef = useRef(null);
  const resultsRef = useRef(null);

  // Focus input on open
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
      setQuery('');
      setResults([]);
      setActiveIndex(-1);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  // Debounced search logic
  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    setLoading(true);
    const delayDebounceFn = setTimeout(async () => {
      try {
        const searchResults = await searchMovies(query);
        setResults(searchResults);
      } catch (error) {
        console.error('Search error:', error);
      } finally {
        setLoading(false);
      }
    }, 300); // 300ms debounce

    return () => clearTimeout(delayDebounceFn);
  }, [query]);

  // Keyboard navigation controls
  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex(prev => (prev < results.length - 1 ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex(prev => (prev > 0 ? prev - 1 : results.length - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (activeIndex >= 0 && activeIndex < results.length) {
        onSelectMovie(results[activeIndex]);
        onClose();
      }
    }
  };

  // Scroll active item into view
  useEffect(() => {
    if (activeIndex >= 0 && resultsRef.current) {
      const activeEl = resultsRef.current.children[activeIndex];
      activeEl?.scrollIntoView({ block: 'nearest' });
    }
  }, [activeIndex]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/90 backdrop-blur-md z-50 flex flex-col p-6 sm:p-12">
      {/* Search Header Container */}
      <div className="w-full max-w-4xl mx-auto flex items-center gap-4 border-b border-purple-500/20 pb-4 mb-6">
        <Search className="text-purple-400" size={24} />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActiveIndex(-1);
          }}
          onKeyDown={handleKeyDown}
          placeholder="Search movies by title, director, or cast..."
          className="flex-1 bg-transparent text-white text-lg sm:text-2xl font-semibold placeholder-zinc-500 border-none outline-none focus:ring-0"
        />
        <button
          onClick={onClose}
          className="p-2 text-zinc-400 hover:text-white hover:bg-white/10 rounded-full transition"
        >
          <X size={20} />
        </button>
      </div>

      {/* Results Box */}
      <div className="w-full max-w-4xl mx-auto flex-1 overflow-y-auto no-scrollbar">
        {loading && (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <div className="w-8 h-8 rounded-full border-2 border-purple-500 border-t-transparent animate-spin" />
            <span className="text-zinc-400 text-xs font-semibold uppercase tracking-wider">Searching CineMatrix database...</span>
          </div>
        )}

        {!loading && query && results.length === 0 && (
          <div className="text-center py-20">
            <span className="text-zinc-500 text-lg block mb-2">No matching titles found</span>
            <span className="text-zinc-600 text-sm">Try typing different keywords or a different genre</span>
          </div>
        )}

        {!loading && results.length > 0 && (
          <div ref={resultsRef} className="flex flex-col gap-2">
            {results.map((movie, index) => {
              const isActive = index === activeIndex;
              return (
                <div
                  key={movie.id}
                  onClick={() => {
                    onSelectMovie(movie);
                    onClose();
                  }}
                  onMouseEnter={() => setActiveIndex(index)}
                  className={`flex items-center gap-4 p-3 rounded-xl cursor-pointer transition border ${
                    isActive 
                      ? 'bg-purple-950/20 border-purple-500/40 shadow-[0_0_15px_rgba(168,85,247,0.1)]' 
                      : 'bg-zinc-900/20 border-transparent hover:bg-zinc-900/50'
                  }`}
                >
                  <img
                    src={movie.poster ? `https://images.weserv.nl/?url=${encodeURIComponent(movie.poster)}&w=64&h=96&fit=cover` : 'https://images.weserv.nl/?url=https%3A%2F%2Fvia.placeholder.com%2F64x96'}
                    alt={movie.title}
                    className="w-12 h-18 object-cover rounded-lg border border-zinc-800"
                    onError={(e) => { e.target.src = 'https://images.weserv.nl/?url=https%3A%2F%2Fvia.placeholder.com%2F64x96'; }}
                  />
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-bold text-white truncate max-w-[250px] sm:max-w-md">
                        {movie.title}
                      </span>
                      <span className="px-1.5 py-0.5 bg-zinc-800 text-zinc-400 rounded text-[9px] font-bold">
                        {movie.releaseYear || 'N/A'}
                      </span>
                    </div>
                    
                    <div className="flex items-center gap-4 text-xs text-zinc-400">
                      <span className="flex items-center gap-1">
                        <Film size={10} /> {movie.genre}
                      </span>
                      <span className="flex items-center gap-1">
                        <User size={10} /> Dir. {movie.director}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 px-3 py-1.5 bg-yellow-500/10 border border-yellow-500/20 rounded-lg text-yellow-400 text-[10px] font-bold">
                    <Star size={10} className="fill-current" />
                    {movie.rating && movie.rating !== 'TBD' ? movie.rating : 'N/A'}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Footer Navigation Help */}
      <div className="w-full max-w-4xl mx-auto border-t border-zinc-900/80 pt-4 flex justify-between text-[10px] text-zinc-500 font-semibold">
        <span>↑↓ Navigate  •  Enter Select  •  Esc Close</span>
        <span>CineMatrix Search Autocomplete</span>
      </div>
    </div>
  );
}
