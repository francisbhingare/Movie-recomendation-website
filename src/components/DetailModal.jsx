// src/components/DetailModal.jsx
'use client';
import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Play, Tv, Star, Plus, Check, ExternalLink, Users, Film } from 'lucide-react';
import { getMovieDetails, getSimilarMovies, getMovieVideos } from '@/services/tmdb';

export default function DetailModal({ 
  movieId, 
  onClose, 
  watchlistIds = [], 
  onToggleWatchlist,
  onNavigateMovie
}) {
  const [movie, setMovie] = useState(null);
  const [similarMovies, setSimilarMovies] = useState([]);
  const [trailerUrl, setTrailerUrl] = useState('');
  const [loading, setLoading] = useState(true);
  const [hoverRating, setHoverRating] = useState(0);
  const [localRatings, setLocalRatings] = useState({});

  // Fetch full details, similar movies, and trailers on ID change
  useEffect(() => {
    if (!movieId) return;

    async function fetchAllDetails() {
      setLoading(true);
      try {
        const details = await getMovieDetails(movieId);
        const similar = await getSimilarMovies(movieId);
        const trailer = await getMovieVideos(movieId);

        setMovie(details);
        setSimilarMovies(similar);
        setTrailerUrl(trailer);
      } catch (error) {
        console.error('Failed to fetch modal details:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchAllDetails();
  }, [movieId]);

  // Load rating from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem('cineMatrixRatings');
      if (saved) setLocalRatings(JSON.parse(saved));
    } catch (e) {}
  }, []);

  if (!movieId) return null;

  // Close on Escape key
  useEffect(() => {
    const handler = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  const handleRateMovie = (rating) => {
    const updated = { ...localRatings, [movie.id]: rating };
    setLocalRatings(updated);
    try {
      localStorage.setItem('cineMatrixRatings', JSON.stringify(updated));
    } catch (e) {}
  };

  const isWatchlist = watchlistIds.includes(movie?.id);
  const currentRating = localRatings[movie?.id] || 0;
  const queryTitle = movie ? encodeURIComponent(movie.title) : '';
  const imdbUrl = movie?.imdbId 
    ? `https://www.imdb.com/title/${movie.imdbId}` 
    : `https://www.imdb.com/find?q=${queryTitle}`;
  const tmdbUrl = movie?.tmdbUrl || `https://www.themoviedb.org/search?query=${queryTitle}`;

  // Use weserv proxy to avoid CORS issues with TMDB images in the modal
  const proxyImg = (url, w = 500, h = 750) => url
    ? `https://images.weserv.nl/?url=${encodeURIComponent(url)}&w=${w}&h=${h}&fit=cover&output=webp`
    : `https://images.weserv.nl/?url=https%3A%2F%2Fvia.placeholder.com%2F${w}x${h}%2F1a1a2e%2F7c3aed%3Ftext%3DNo%2BPoster`;

  return (
    <AnimatePresence>
      <div 
        className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4 md:p-6 overflow-y-auto no-scrollbar"
        onClick={onClose}
      >
        <motion.div
          className="bg-zinc-950 border border-purple-500/20 text-white rounded-3xl w-full max-w-4xl relative overflow-hidden shadow-[0_0_60px_rgba(147,51,234,0.35)] my-8"
          initial={{ scale: 0.9, y: 30, opacity: 0 }}
          animate={{ scale: 1, y: 0, opacity: 1 }}
          exit={{ scale: 0.9, y: 30, opacity: 0 }}
          transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Close button */}
          <button
            className="absolute top-4 right-4 text-zinc-400 hover:text-white hover:bg-white/10 p-2.5 rounded-full transition z-50"
            onClick={onClose}
            aria-label="Close details"
          >
            <X size={20} />
          </button>

          {loading ? (
            <div className="h-[60vh] flex flex-col items-center justify-center gap-3">
              <div className="w-10 h-10 rounded-full border-2 border-purple-500 border-t-transparent animate-spin" />
              <span className="text-zinc-500 text-xs font-semibold uppercase tracking-widest">Loading details...</span>
            </div>
          ) : movie ? (
            <div className="flex flex-col">
              {/* Backdrop Header image */}
              <div className="relative w-full aspect-[21/9] sm:aspect-[2.4/1] overflow-hidden">
                <img
                  src={proxyImg(movie.backdrop || movie.poster, 1280, 540)}
                  alt={movie.title}
                  className="w-full h-full object-cover object-center filter brightness-[0.6] saturate-[1.15]"
                  onError={(e) => { e.target.src = proxyImg(null, 1280, 540); }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/40 to-transparent" />
              </div>

              {/* Layout Content Body */}
              <div className="px-6 md:px-10 pb-10 -mt-16 sm:-mt-24 z-10 relative flex flex-col gap-6">
                
                {/* Poster and Title Info */}
                <div className="flex flex-col sm:flex-row gap-6 items-center sm:items-end">
                  <img
                    src={proxyImg(movie.poster, 300, 450)}
                    alt={movie.title}
                    className="w-36 sm:w-44 h-auto rounded-2xl shadow-2xl border-2 border-white/10 object-cover shrink-0 z-20"
                    onError={(e) => { e.target.src = proxyImg(null, 300, 450); }}
                  />
                  <div className="flex-1 text-center sm:text-left">
                    <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-white mb-2 leading-tight">
                      {movie.title}
                    </h2>
                    
                    <div className="flex flex-wrap justify-center sm:justify-start items-center gap-3 text-xs sm:text-sm text-purple-300 font-medium mb-4">
                      <span className="px-2.5 py-0.5 bg-purple-900/40 border border-purple-500/30 rounded-full">
                        {movie.genre}
                      </span>
                      <span>•</span>
                      <span>{movie.releaseYear}</span>
                      <span>•</span>
                      <span>{movie.runtime} min</span>
                      <span>•</span>
                      <span className="flex items-center gap-1 text-yellow-400 font-bold">
                        <Star size={14} className="fill-current text-yellow-400" />
                        {movie.rating && movie.rating !== 'TBD' ? movie.rating : 'N/A'}
                      </span>
                    </div>

                    {/* Quick actions for Modal */}
                    <div className="flex flex-wrap justify-center sm:justify-start gap-3">
                      <button
                        onClick={() => onToggleWatchlist(movie)}
                        className={`px-5 py-2 rounded-xl text-xs sm:text-sm font-bold transition flex items-center gap-1.5 border ${
                          isWatchlist
                            ? 'bg-purple-950/40 hover:bg-purple-950/60 border-purple-500/40 text-purple-300'
                            : 'bg-white text-black hover:bg-zinc-200 border-transparent'
                        }`}
                      >
                        {isWatchlist ? <Check size={16} /> : <Plus size={16} />}
                        {isWatchlist ? 'Watchlist' : 'Add to Watchlist'}
                      </button>
                      <a
                        href={imdbUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-4 py-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-xl text-xs sm:text-sm font-bold text-yellow-400 transition flex items-center gap-1.5"
                      >
                        IMDb <ExternalLink size={12} />
                      </a>
                      <a
                        href={tmdbUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-4 py-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-xl text-xs sm:text-sm font-bold text-blue-400 transition flex items-center gap-1.5"
                      >
                        TMDB <ExternalLink size={12} />
                      </a>
                    </div>
                  </div>
                </div>

                {/* Grid layout details */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 border-t border-zinc-900 pt-6">
                  {/* Left Column: Description & Recommendations */}
                  <div className="md:col-span-2 flex flex-col gap-6">
                    <div>
                      <h4 className="text-sm font-bold text-zinc-400 uppercase tracking-wider mb-2">Synopsis</h4>
                      <p className="text-zinc-200 leading-relaxed text-sm sm:text-base">
                        {movie.description}
                      </p>
                    </div>

                    {/* Recommendation Reason Callout */}
                    <div className="p-4 rounded-xl bg-purple-950/15 border border-purple-500/20 shadow-inner">
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-purple-400 mb-1 flex items-center gap-1.5">
                        <span>✨</span> Why you’ll love it
                      </h4>
                      <p className="text-purple-100 text-sm italic">
                        "{movie.recommendationReason || 'Tailored to match your genre selection and ratings.'}"
                      </p>
                    </div>

                    {/* Similar recommendations inside modal */}
                    {similarMovies.length > 0 && (
                      <div className="mt-2">
                        <h4 className="text-sm font-bold text-zinc-400 uppercase tracking-wider mb-3.5 flex items-center gap-1.5">
                          <Film size={14} /> Similar Releases
                        </h4>
                        <div className="grid grid-cols-3 gap-3">
                          {similarMovies.map(m => (
                            <div 
                              key={m.id}
                              onClick={() => onNavigateMovie(m.id)}
                              className="group cursor-pointer flex flex-col gap-1.5"
                            >
                              <div className="aspect-[2/3] rounded-lg overflow-hidden border border-zinc-900 bg-zinc-900 group-hover:border-purple-500/40 transition">
                                <img
                                  src={proxyImg(m.poster, 150, 225)}
                                  alt={m.title}
                                  className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                                  onError={(e) => { e.target.src = proxyImg(null, 150, 225); }}
                                />
                              </div>
                              <span className="text-[10px] font-bold text-zinc-300 truncate group-hover:text-purple-400 transition">
                                {m.title}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Right Column: Cast & Crew / Video Trailer / Watch / Rating */}
                  <div className="flex flex-col gap-6">
                    {/* Rate/Review Panel */}
                    <div className="p-4 rounded-xl bg-zinc-900/50 border border-zinc-800 flex flex-col gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                        Rate this film
                      </span>
                      <div className="flex gap-1" onMouseLeave={() => setHoverRating(0)}>
                        {[1, 2, 3, 4, 5].map(star => {
                          const isActive = star <= (hoverRating || currentRating);
                          return (
                            <button
                              key={star}
                              className="transition-transform hover:scale-115 focus:outline-none"
                              onMouseEnter={() => setHoverRating(star)}
                              onClick={() => handleRateMovie(star)}
                            >
                              <Star 
                                size={22} 
                                className={`transition-colors ${
                                  isActive 
                                    ? 'fill-yellow-400 text-yellow-400 drop-shadow-[0_0_8px_rgba(250,204,21,0.6)]' 
                                    : 'text-zinc-600 hover:text-zinc-400'
                                }`} 
                              />
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Cast & Director Panel */}
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-400 mb-3 flex items-center gap-1.5">
                        <Users size={12} /> Cast & Crew
                      </h4>
                      <div className="flex flex-col gap-2 text-xs">
                        <div className="flex justify-between border-b border-zinc-900 pb-1.5">
                          <span className="text-zinc-400">Director</span>
                          <span className="font-semibold text-white">{movie.director}</span>
                        </div>
                        {movie.cast && movie.cast.map(c => (
                          <div key={c.name} className="flex justify-between border-b border-zinc-900/50 pb-1 text-zinc-300">
                            <span className="truncate max-w-[140px]">{c.name}</span>
                            <span className="text-zinc-500 truncate max-w-[140px] italic">{c.character}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Where to Watch */}
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-400 mb-2.5 flex items-center gap-1.5">
                        <Tv size={12} /> Where to watch
                      </h4>
                      <div className="flex flex-col gap-1.5">
                        {movie.watchLinks.map(link => (
                          <a
                            key={link.platform}
                            href={link.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3.5 py-2 bg-zinc-900 hover:bg-purple-950 border border-zinc-800 hover:border-purple-500/25 rounded-lg text-xs font-bold transition flex items-center justify-between"
                          >
                            <span className="flex items-center gap-1.5">
                              <Play size={10} className="fill-current text-purple-400" />
                              {link.platform}
                            </span>
                            <ExternalLink size={10} className="text-zinc-500" />
                          </a>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Expanded Video Trailer Row */}
                {trailerUrl && (
                  <div className="mt-4 pt-6 border-t border-zinc-900">
                    <h4 className="text-sm font-bold text-white mb-4">Official Video Trailer</h4>
                    <div className="w-full relative rounded-2xl overflow-hidden aspect-video bg-black border border-zinc-800">
                      <iframe
                        src={trailerUrl}
                        title={`${movie.title} trailer`}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        className="absolute inset-0 w-full h-full border-0"
                      />
                    </div>
                  </div>
                )}

              </div>
            </div>
          ) : (
            <div className="h-[60vh] flex items-center justify-center">
              <span className="text-zinc-500">Failed to load movie details.</span>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
