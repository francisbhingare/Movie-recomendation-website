'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Info, Plus, Check, Star, Sparkles } from 'lucide-react';

export default function MovieCard({ 
  movie, 
  onSelect, 
  onWatchTrailer, 
  isWatchlist = false, 
  onToggleWatchlist 
}) {
  const [hovered, setHovered] = useState(false);
  const [loading, setLoading] = useState(true);
  const [imageError, setImageError] = useState(false);

  const handleSelect = (e) => {
    e.stopPropagation();
    onSelect(movie);
  };

  const handleTrailer = (e) => {
    e.stopPropagation();
    onWatchTrailer(movie);
  };

  const handleWatchlist = (e) => {
    e.stopPropagation();
    onToggleWatchlist(movie);
  };

  const queryTitle = encodeURIComponent(movie.title || '');
  const imdbUrl = movie.imdbId 
    ? `https://www.imdb.com/title/${movie.imdbId}` 
    : `https://www.imdb.com/find?q=${queryTitle}`;
  const tmdbUrl = movie.tmdbUrl || `https://www.themoviedb.org/search?query=${queryTitle}`;

  // Use weserv.nl proxy as primary to avoid CORS issues, fall back to a placeholder
  const proxyUrl = movie.poster
    ? `https://images.weserv.nl/?url=${encodeURIComponent(movie.poster)}&w=300&h=450&fit=cover&output=webp`
    : null;
  const fallbackUrl = `https://images.weserv.nl/?url=https%3A%2F%2Fvia.placeholder.com%2F300x450%2F1a1a2e%2F7c3aed%3Ftext%3D${queryTitle}`;

  return (
    <div
      className="relative shrink-0 w-[160px] sm:w-[200px] aspect-[2/3] rounded-xl overflow-visible cursor-pointer z-0 select-none"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={handleSelect}
    >
      {/* Poster Image Layer */}
      <div className="w-full h-full rounded-xl overflow-hidden bg-zinc-900 border border-zinc-800 relative shadow-lg">
        {/* Skeleton loader */}
        {loading && (
          <div className="absolute inset-0 bg-gradient-to-br from-zinc-900 via-zinc-800 to-zinc-900 animate-pulse flex flex-col items-center justify-center gap-2">
            <div className="w-8 h-8 rounded-full bg-zinc-700/60" />
            <div className="w-16 h-2 rounded bg-zinc-700/60" />
          </div>
        )}
        <img
          src={imageError ? fallbackUrl : (proxyUrl || fallbackUrl)}
          alt={movie.title}
          className={`w-full h-full object-cover transition-all duration-500 ${loading ? 'opacity-0' : 'opacity-100'} ${hovered ? 'scale-105' : 'scale-100'}`}
          onLoad={() => setLoading(false)}
          onError={() => {
            // Try direct URL on proxy fail
            if (!imageError) {
              setImageError(true);
              setLoading(false);
            }
          }}
          loading="lazy"
        />
        
        {/* Gradient overlay at bottom for title */}
        {!loading && (
          <div className="absolute bottom-0 inset-x-0 h-24 bg-gradient-to-t from-black/90 via-black/40 to-transparent pointer-events-none" />
        )}

        {/* Top badges (Rating and Genre) */}
        {!loading && (
          <div className="absolute top-2 left-2 flex flex-col gap-1 z-10 pointer-events-none">
            <span className="px-2 py-0.5 bg-black/80 backdrop-blur-md border border-yellow-500/30 rounded text-[10px] font-bold text-yellow-400 flex items-center gap-1">
              <Star size={9} className="fill-current text-yellow-400" />
              {movie.rating && movie.rating !== 'TBD' ? movie.rating : 'N/A'}
            </span>
          </div>
        )}

        {/* Bottom title */}
        {!loading && (
          <div className="absolute bottom-2 left-2 right-2 pointer-events-none">
            <p className="text-white text-[11px] font-bold leading-tight line-clamp-2 drop-shadow-lg">
              {movie.title}
            </p>
            <p className="text-zinc-400 text-[9px] font-semibold mt-0.5">{movie.releaseYear || 'N/A'}</p>
          </div>
        )}
      </div>

      {/* Hover Expansion Card */}
      <AnimatePresence>
        {hovered && (
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: -4 }}
            animate={{ opacity: 1, scale: 1.06, y: -12 }}
            exit={{ opacity: 0, scale: 0.92, y: -4 }}
            transition={{ type: 'spring', damping: 22, stiffness: 240 }}
            className="absolute inset-x-0 -top-4 bg-zinc-950/98 border border-purple-500/30 rounded-2xl p-3.5 shadow-[0_20px_50px_rgba(0,0,0,0.95),0_0_25px_rgba(168,85,247,0.2)] flex flex-col justify-between z-40 pointer-events-auto"
            onClick={handleSelect}
            style={{ bottom: '-90px' }}
          >
            {/* Backdrop/Poster thumbnail at top */}
            <div className="w-full aspect-video rounded-lg overflow-hidden relative border border-zinc-800 bg-zinc-900 mb-2.5">
              <img
                src={imageError ? fallbackUrl : (proxyUrl || fallbackUrl)}
                alt={movie.title}
                className="w-full h-full object-cover"
                onError={(e) => { e.target.src = fallbackUrl; }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
              
              {/* Genre badge on thumbnail */}
              <div className="absolute bottom-2 left-2">
                <span className="px-2 py-0.5 bg-purple-600/80 backdrop-blur-sm rounded text-[9px] font-bold text-white">
                  {movie.genre}
                </span>
              </div>
            </div>

            {/* Movie info section */}
            <div className="flex flex-col gap-1.5 mb-2.5">
              <h4 className="text-white text-xs font-extrabold leading-tight line-clamp-1">{movie.title}</h4>
              <div className="flex items-center gap-2 text-[9px] text-zinc-400 font-semibold">
                <span className="text-yellow-400 flex items-center gap-0.5">
                  <Star size={8} className="fill-current" />{movie.rating || 'N/A'}
                </span>
                <span>•</span>
                <span>{movie.releaseYear || 'N/A'}</span>
                {movie.runtime && <><span>•</span><span>{movie.runtime}m</span></>}
              </div>
              <p className="text-[10px] text-zinc-300 leading-relaxed line-clamp-3">
                {movie.description || 'No description available.'}
              </p>
              
              {/* Recommendation reason badge */}
              {movie.recommendationReason && (
                <div className="flex items-start gap-1 px-2 py-1.5 bg-purple-900/20 border border-purple-500/20 rounded-lg mt-0.5">
                  <Sparkles size={9} className="text-purple-400 shrink-0 mt-0.5" />
                  <p className="text-[9px] text-purple-300 leading-snug">{movie.recommendationReason}</p>
                </div>
              )}
            </div>

            {/* Action bar */}
            <div className="flex items-center justify-between border-t border-zinc-800/80 pt-2 gap-1.5">
              <div className="flex items-center gap-1.5">
                <button
                  onClick={handleTrailer}
                  className="px-2.5 py-1.5 bg-purple-600 hover:bg-purple-500 text-white rounded-lg transition-colors text-[9px] font-bold flex items-center gap-1"
                  title="Watch Trailer"
                >
                  <Play size={10} className="fill-current" /> Trailer
                </button>
                <button
                  onClick={handleSelect}
                  className="p-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded-lg transition-colors border border-zinc-700/50"
                  title="View Details"
                >
                  <Info size={11} />
                </button>
                <button
                  onClick={handleWatchlist}
                  className={`p-1.5 rounded-lg transition-colors border ${
                    isWatchlist 
                      ? 'bg-purple-900/40 hover:bg-purple-900/60 text-purple-400 border-purple-500/40' 
                      : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border-zinc-700/50'
                  }`}
                  title={isWatchlist ? 'Remove from Watchlist' : 'Add to Watchlist'}
                >
                  {isWatchlist ? <Check size={11} /> : <Plus size={11} />}
                </button>
              </div>

              <div className="flex items-center gap-1">
                <a
                  href={imdbUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="px-1.5 py-0.5 bg-yellow-500/10 hover:bg-yellow-500/20 text-yellow-400 border border-yellow-500/20 rounded text-[8px] font-extrabold tracking-wider transition-colors"
                >
                  IMDb
                </a>
                <a
                  href={tmdbUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="px-1.5 py-0.5 bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 border border-blue-500/20 rounded text-[8px] font-extrabold tracking-wider transition-colors"
                >
                  TMDB
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
