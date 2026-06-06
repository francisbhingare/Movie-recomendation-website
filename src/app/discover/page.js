'use client';
import { useState, useEffect, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import { Play, Info, Plus, Check, Star, Sparkles, AlertCircle, X } from 'lucide-react';
import { getPopularMovies, getTopRatedMovies, getUpcomingMovies } from '@/services/tmdb';
import { getSmartRecommendations } from '@/services/recommender';
import { movies } from '@/data/movies';
import UIOverlay from '@/components/UIOverlay';
import ThreeDShowcase from '@/components/ThreeDShowcase';
import MovieCarousel from '@/components/MovieCarousel';
import DetailModal from '@/components/DetailModal';
import SearchOverlay from '@/components/SearchOverlay';

function DiscoverContent() {
  const router = useRouter();
  
  // Tab selected (Recommended, Watchlist, or specific Genres)
  const [activeGenre, setActiveGenre] = useState('Recommended');
  
  // Movies list states
  const [popularMovies, setPopularMovies] = useState([]);
  const [topRatedMovies, setTopRatedMovies] = useState([]);
  const [upcomingMovies, setUpcomingMovies] = useState([]);
  const [recommendations, setRecommendations] = useState(null);
  
  // Featured hero movie
  const [featuredMovie, setFeaturedMovie] = useState(null);

  // Watchlist & Favorites persisted lists
  const [watchlist, setWatchlist] = useState([]);
  
  // Overlays & Modal triggers
  const [searchOpen, setSearchOpen] = useState(false);
  const [selectedMovieId, setSelectedMovieId] = useState(null);
  const [activeTrailerUrl, setActiveTrailerUrl] = useState(null);
  
  // User preferences profile state
  const [userPrefs, setUserPrefs] = useState(null);

  // Load preferences, watchlist, and catalogs on mount
  useEffect(() => {
    try {
      const savedPrefs = localStorage.getItem('cineMatrixPreferences');
      const savedRatings = localStorage.getItem('cineMatrixRatings');
      const savedWatchlist = localStorage.getItem('cineMatrixWatchlist');
      
      // If no preferences found, redirect to onboarding page
      if (!savedPrefs) {
        router.push('/');
        return;
      }

      setUserPrefs(JSON.parse(savedPrefs));
      if (savedWatchlist) setWatchlist(JSON.parse(savedWatchlist));
    } catch (e) {
      console.error('Failed to parse storage:', e);
    }
  }, [router]);

  // Fetch lists and recommendations from TMDB/Mock
  useEffect(() => {
    async function fetchCatalogs() {
      try {
        const [popular, topRated, upcoming] = await Promise.all([
          getPopularMovies(),
          getTopRatedMovies(),
          getUpcomingMovies()
        ]);

        setPopularMovies(popular);
        setTopRatedMovies(topRated);
        setUpcomingMovies(upcoming);

        // Set the top popular movie as the featured hero banner
        if (popular.length > 0) {
          setFeaturedMovie(popular[0]);
        }
      } catch (error) {
        console.error('Failed to load movie categories:', error);
      }
    }

    fetchCatalogs();
  }, []);

  // Compute recommendations dynamically based on onboarding preferences
  useEffect(() => {
    if (userPrefs) {
      const recs = getSmartRecommendations(userPrefs);
      setRecommendations(recs);
    }
  }, [userPrefs]);

  const handleToggleWatchlist = (movie) => {
    const isAdded = watchlist.some(m => m.id === movie.id);
    let updated = [];
    if (isAdded) {
      updated = watchlist.filter(m => m.id !== movie.id);
    } else {
      updated = [...watchlist, movie];
    }
    setWatchlist(updated);
    try {
      localStorage.setItem('cineMatrixWatchlist', JSON.stringify(updated));
    } catch (e) {}
  };

  const handleWatchTrailer = (movie) => {
    const query = encodeURIComponent(movie.title);
    const url = movie.trailerUrl || `https://www.youtube.com/embed?listType=search&list=${query}+official+trailer&autoplay=1`;
    setActiveTrailerUrl(url);
  };

  const handleResetOnboarding = () => {
    try {
      localStorage.removeItem('cineMatrixPreferences');
      localStorage.removeItem('cineMatrixRatings');
    } catch (e) {}
    router.push('/');
  };

  const handleNavigateMovie = (id) => {
    setSelectedMovieId(id);
  };

  const watchlistIds = watchlist.map(m => m.id);

  return (
    <main className="min-h-screen bg-zinc-950 text-white selection:bg-purple-500/30 overflow-x-hidden pb-12">
      {/* Sticky Cinematic Header Navigation */}
      <UIOverlay 
        watchlistCount={watchlist.length}
        onSearchOpen={() => setSearchOpen(true)}
        onResetOnboarding={handleResetOnboarding}
        activeGenre={activeGenre}
        onSelectGenre={setActiveGenre}
      />

      {/* Hero Banner Showcase Area */}
      {featuredMovie && (
        <section className="relative w-full pt-24 pb-10 px-6 sm:px-12 md:py-28 flex flex-col md:flex-row items-center gap-8 md:gap-12 min-h-[500px] border-b border-zinc-900/50 bg-gradient-to-b from-purple-950/5 via-zinc-950 to-zinc-950">
          {/* Background decoration grid */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-purple-900/10 via-transparent to-transparent pointer-events-none z-0" />
          
          {/* Left Side: Featured Title details */}
          <div className="flex-1 z-10 text-center md:text-left flex flex-col items-center md:items-start max-w-xl">
            <span className="flex items-center gap-1.5 px-3 py-1 bg-purple-500/15 border border-purple-500/25 rounded-full text-xs font-bold text-purple-400 mb-4 tracking-wider uppercase animate-pulse">
              <Sparkles size={12} /> Featured Release
            </span>
            <h2 className="text-4xl sm:text-6xl font-black tracking-tight text-white mb-3.5 leading-tight">
              {featuredMovie.title}
            </h2>
            <div className="flex items-center gap-3 text-xs sm:text-sm font-semibold text-zinc-400 mb-4">
              <span className="text-yellow-400 flex items-center gap-0.5 font-bold">
                ★ {featuredMovie.rating}
              </span>
              <span>•</span>
              <span>{featuredMovie.releaseYear}</span>
              <span>•</span>
              <span className="px-2 py-0.5 bg-zinc-800 rounded">{featuredMovie.genre}</span>
            </div>
            <p className="text-sm sm:text-base text-zinc-300 leading-relaxed mb-6 max-w-md line-clamp-4">
              {featuredMovie.description}
            </p>
            <div className="flex items-center gap-3">
              <button
                onClick={() => handleWatchTrailer(featuredMovie)}
                className="px-6 py-3 bg-white hover:bg-zinc-200 text-black font-extrabold rounded-xl text-sm transition flex items-center gap-2"
              >
                <Play size={16} className="fill-current text-black" /> Watch Trailer
              </button>
              <button
                onClick={() => setSelectedMovieId(featuredMovie.id)}
                className="px-5 py-3 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-xl text-sm font-bold text-white transition flex items-center gap-2"
              >
                <Info size={16} /> Details
              </button>
              <button
                onClick={() => handleToggleWatchlist(featuredMovie)}
                className={`p-3 rounded-xl border transition ${
                  watchlistIds.includes(featuredMovie.id)
                    ? 'bg-purple-950/30 border-purple-500/40 text-purple-400'
                    : 'bg-zinc-900 border-zinc-800 text-white'
                }`}
                title="Add to Watchlist"
              >
                {watchlistIds.includes(featuredMovie.id) ? <Check size={16} /> : <Plus size={16} />}
              </button>
            </div>
          </div>

          {/* Right Side: Interactive 3D Showcase ring */}
          <div className="w-full md:w-[420px] lg:w-[480px] shrink-0 z-10">
            <ThreeDShowcase 
              moviesList={popularMovies} 
              onSelectMovie={(m) => setSelectedMovieId(m.id)} 
            />
          </div>
        </section>
      )}

      {/* Main categories scroll carousels section */}
      <section className="relative z-10 flex flex-col gap-2 mt-4">
        
        {/* RECOMMENDED TAB */}
        {activeGenre === 'Recommended' && recommendations && (
          <>
            <MovieCarousel
              title="Recommended For You"
              moviesList={recommendations.genreRecommendations}
              onSelectMovie={(m) => setSelectedMovieId(m.id)}
              onWatchTrailer={handleWatchTrailer}
              watchlistIds={watchlistIds}
              onToggleWatchlist={handleToggleWatchlist}
            />
            <MovieCarousel
              title="Mind-Bending Masterpieces"
              moviesList={recommendations.mindBending}
              onSelectMovie={(m) => setSelectedMovieId(m.id)}
              onWatchTrailer={handleWatchTrailer}
              watchlistIds={watchlistIds}
              onToggleWatchlist={handleToggleWatchlist}
            />
            <MovieCarousel
              title="Hidden Gems"
              moviesList={recommendations.hiddenGems}
              onSelectMovie={(m) => setSelectedMovieId(m.id)}
              onWatchTrailer={handleWatchTrailer}
              watchlistIds={watchlistIds}
              onToggleWatchlist={handleToggleWatchlist}
            />
            <MovieCarousel
              title="Oscar Winners & Directorial Hits"
              moviesList={recommendations.oscarWinners}
              onSelectMovie={(m) => setSelectedMovieId(m.id)}
              onWatchTrailer={handleWatchTrailer}
              watchlistIds={watchlistIds}
              onToggleWatchlist={handleToggleWatchlist}
            />
            <MovieCarousel
              title="Cult Classics"
              moviesList={recommendations.cultClassics}
              onSelectMovie={(m) => setSelectedMovieId(m.id)}
              onWatchTrailer={handleWatchTrailer}
              watchlistIds={watchlistIds}
              onToggleWatchlist={handleToggleWatchlist}
            />
            <MovieCarousel
              title="Family Friendly Releases"
              moviesList={recommendations.familyFriendly}
              onSelectMovie={(m) => setSelectedMovieId(m.id)}
              onWatchTrailer={handleWatchTrailer}
              watchlistIds={watchlistIds}
              onToggleWatchlist={handleToggleWatchlist}
            />
            <MovieCarousel
              title="New Releases"
              moviesList={recommendations.newReleases}
              onSelectMovie={(m) => setSelectedMovieId(m.id)}
              onWatchTrailer={handleWatchTrailer}
              watchlistIds={watchlistIds}
              onToggleWatchlist={handleToggleWatchlist}
            />
          </>
        )}

        {/* WATCHLIST TAB */}
        {activeGenre === 'Watchlist' && (
          <div className="w-full">
            {watchlist.length > 0 ? (
              <MovieCarousel
                title="Your Watchlist"
                moviesList={watchlist}
                onSelectMovie={(m) => setSelectedMovieId(m.id)}
                onWatchTrailer={handleWatchTrailer}
                watchlistIds={watchlistIds}
                onToggleWatchlist={handleToggleWatchlist}
              />
            ) : (
              <div className="max-w-md mx-auto text-center py-20 px-6 bg-zinc-900/40 border border-zinc-900 rounded-3xl mt-8 flex flex-col items-center gap-3">
                <AlertCircle className="text-zinc-500" size={36} />
                <h3 className="text-lg font-bold text-white">Your Watchlist is empty</h3>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Hover over movie posters and click the '+' button to build your personalized watch catalog.
                </p>
                <button
                  onClick={() => setActiveGenre('Recommended')}
                  className="mt-2 px-4 py-2 bg-purple-600 hover:bg-purple-500 rounded-lg text-xs font-bold text-white transition"
                >
                  Explore recommendations
                </button>
              </div>
            )}
            
            {/* Show trending and upcoming lists below empty watchlist as suggestions */}
            <MovieCarousel
              title="Trending Hits to Add"
              moviesList={popularMovies}
              onSelectMovie={(m) => setSelectedMovieId(m.id)}
              onWatchTrailer={handleWatchTrailer}
              watchlistIds={watchlistIds}
              onToggleWatchlist={handleToggleWatchlist}
            />
          </div>
        )}

        {/* INDIVIDUAL GENRES TAB */}
        {activeGenre !== 'Recommended' && activeGenre !== 'Watchlist' && (
          <>
            <MovieCarousel
              title={`Top ${activeGenre} Releases`}
              moviesList={movies.filter(m => m.genre === activeGenre).slice(0, 10).map(m => {
                const queryTitle = encodeURIComponent(m.title);
                return {
                  ...m,
                  releaseYear: 2005 + (m.id % 20),
                  rating: (7.2 + (m.id % 2.5)).toFixed(1),
                  runtime: 95 + (m.id * 3) % 60,
                  trailerUrl: m.trailerUrl || `https://www.youtube.com/embed?listType=search&list=${queryTitle}+official+trailer`,
                  watchUrl: m.watchUrl || `https://play.google.com/store/search?q=${queryTitle}&c=movies`,
                  watchLinks: m.watchLinks || [
                    { platform: 'Netflix', url: `https://www.netflix.com/search?q=${queryTitle}` },
                    { platform: 'Amazon Prime', url: `https://www.amazon.com/s?k=${queryTitle}+movie` },
                    { platform: 'Google Play', url: `https://play.google.com/store/search?q=${queryTitle}&c=movies` }
                  ]
                };
              })}
              onSelectMovie={(m) => setSelectedMovieId(m.id)}
              onWatchTrailer={handleWatchTrailer}
              watchlistIds={watchlistIds}
              onToggleWatchlist={handleToggleWatchlist}
            />
            
            <MovieCarousel
              title="You might also like"
              moviesList={topRatedMovies.filter(m => m.genre !== activeGenre)}
              onSelectMovie={(m) => setSelectedMovieId(m.id)}
              onWatchTrailer={handleWatchTrailer}
              watchlistIds={watchlistIds}
              onToggleWatchlist={handleToggleWatchlist}
            />
          </>
        )}

        {/* STANDARDIZED CATOLOG ROWS FOR EXPLORATION */}
        {activeGenre === 'Recommended' && (
          <>
            <MovieCarousel
              title="Trending Now"
              moviesList={popularMovies}
              onSelectMovie={(m) => setSelectedMovieId(m.id)}
              onWatchTrailer={handleWatchTrailer}
              watchlistIds={watchlistIds}
              onToggleWatchlist={handleToggleWatchlist}
            />
            <MovieCarousel
              title="Top Rated Classics"
              moviesList={topRatedMovies}
              onSelectMovie={(m) => setSelectedMovieId(m.id)}
              onWatchTrailer={handleWatchTrailer}
              watchlistIds={watchlistIds}
              onToggleWatchlist={handleToggleWatchlist}
            />
            <MovieCarousel
              title="Upcoming Releases"
              moviesList={upcomingMovies}
              onSelectMovie={(m) => setSelectedMovieId(m.id)}
              onWatchTrailer={handleWatchTrailer}
              watchlistIds={watchlistIds}
              onToggleWatchlist={handleToggleWatchlist}
            />
          </>
        )}

      </section>

      {/* Expanded detailed movie card/modal */}
      {selectedMovieId && (
        <DetailModal 
          movieId={selectedMovieId} 
          onClose={() => setSelectedMovieId(null)} 
          watchlistIds={watchlistIds}
          onToggleWatchlist={handleToggleWatchlist}
          onNavigateMovie={handleNavigateMovie}
        />
      )}

      {/* Full-Screen YouTube Video Trailer Overlay Popup */}
      {activeTrailerUrl && (
        <div 
          className="fixed inset-0 bg-black/95 z-55 flex items-center justify-center p-4"
          onClick={() => setActiveTrailerUrl(null)}
        >
          <button
            onClick={() => setActiveTrailerUrl(null)}
            className="absolute top-6 right-6 text-zinc-400 hover:text-white hover:bg-white/10 p-2.5 rounded-full transition"
            aria-label="Close trailer player"
          >
            <X size={20} />
          </button>
          
          <div 
            className="w-full max-w-5xl aspect-video rounded-3xl overflow-hidden shadow-2xl border border-zinc-800 bg-black relative"
            onClick={(e) => e.stopPropagation()}
          >
            <iframe
              src={activeTrailerUrl}
              title="Movie Trailer Player"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="absolute inset-0 w-full h-full border-0"
            />
          </div>
        </div>
      )}

      {/* Real-time search panel overlay */}
      <SearchOverlay 
        isOpen={searchOpen} 
        onClose={() => setSearchOpen(false)} 
        onSelectMovie={(m) => setSelectedMovieId(m.id)}
      />
    </main>
  );
}

export default function DiscoverPage() {
  return (
    <Suspense fallback={<div className="w-full h-screen bg-black flex items-center justify-center text-white">Loading...</div>}>
      <DiscoverContent />
    </Suspense>
  )
}
