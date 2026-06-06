'use client';
import { useRef, useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import MovieCard from './MovieCard';

export default function MovieCarousel({ 
  title, 
  moviesList = [], 
  onSelectMovie, 
  onWatchTrailer, 
  watchlistIds = [], 
  onToggleWatchlist 
}) {
  const carouselRef = useRef(null);
  const [showLeftArrow, setShowLeftArrow] = useState(false);
  const [showRightArrow, setShowRightArrow] = useState(true);
  
  // Drag scroll state variables
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);
  const [hasMoved, setHasMoved] = useState(false);

  const checkArrows = () => {
    if (carouselRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = carouselRef.current;
      setShowLeftArrow(scrollLeft > 2);
      setShowRightArrow(scrollLeft < scrollWidth - clientWidth - 2);
    }
  };

  useEffect(() => {
    const el = carouselRef.current;
    if (el) {
      el.addEventListener('scroll', checkArrows);
      // initial check
      checkArrows();
      // resize observer to update arrow state on screen size changes
      const observer = new ResizeObserver(checkArrows);
      observer.observe(el);
      return () => {
        el.removeEventListener('scroll', checkArrows);
        observer.disconnect();
      };
    }
  }, [moviesList]);

  // Handle slide controls
  const handleScroll = (direction) => {
    if (carouselRef.current) {
      const { clientWidth } = carouselRef.current;
      const scrollAmount = clientWidth * 0.75;
      carouselRef.current.scrollTo({
        left: carouselRef.current.scrollLeft + (direction === 'left' ? -scrollAmount : scrollAmount),
        behavior: 'smooth'
      });
    }
  };

  // Mouse Drag Scroll event handlers
  const handleMouseDown = (e) => {
    setIsDragging(true);
    setHasMoved(false);
    setStartX(e.pageX - carouselRef.current.offsetLeft);
    setScrollLeft(carouselRef.current.scrollLeft);
  };

  const handleMouseMove = (e) => {
    if (!isDragging) return;
    e.preventDefault();
    const x = e.pageX - carouselRef.current.offsetLeft;
    const walk = (x - startX) * 1.5; // scroll speed multiplier
    if (Math.abs(walk) > 5) setHasMoved(true);
    carouselRef.current.scrollLeft = scrollLeft - walk;
  };

  const handleMouseUpOrLeave = () => {
    setIsDragging(false);
  };

  if (moviesList.length === 0) return null;

  return (
    <div className="relative flex flex-col gap-3.5 my-6 group/carousel">
      {/* Title */}
      <h3 className="text-lg sm:text-xl font-bold tracking-tight text-white/90 px-6 sm:px-12 flex items-center gap-2">
        <span className="w-1 h-5 rounded-full bg-purple-500" />
        {title}
      </h3>

      <div className="relative w-full">
        {/* Left Arrow Button */}
        {showLeftArrow && (
          <button
            onClick={() => handleScroll('left')}
            className="absolute left-0 top-0 bottom-0 w-12 sm:w-16 z-30 bg-gradient-to-r from-zinc-950 via-zinc-950/80 to-transparent flex items-center justify-center opacity-0 group-hover/carousel:opacity-100 transition-opacity duration-300 pointer-events-auto border-none focus:outline-none"
            aria-label="Scroll Left"
          >
            <div className="p-2 rounded-full bg-zinc-900/80 border border-zinc-800 hover:bg-purple-900 text-white transition-colors duration-200">
              <ChevronLeft size={20} />
            </div>
          </button>
        )}

        {/* Right Arrow Button */}
        {showRightArrow && (
          <button
            onClick={() => handleScroll('right')}
            className="absolute right-0 top-0 bottom-0 w-12 sm:w-16 z-30 bg-gradient-to-l from-zinc-950 via-zinc-950/80 to-transparent flex items-center justify-center opacity-0 group-hover/carousel:opacity-100 transition-opacity duration-300 pointer-events-auto border-none focus:outline-none"
            aria-label="Scroll Right"
          >
            <div className="p-2 rounded-full bg-zinc-900/80 border border-zinc-800 hover:bg-purple-900 text-white transition-colors duration-200">
              <ChevronRight size={20} />
            </div>
          </button>
        )}

        {/* Scroll Container */}
        <div
          ref={carouselRef}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUpOrLeave}
          onMouseLeave={handleMouseUpOrLeave}
          className={`flex gap-4.5 overflow-x-auto overflow-y-visible px-6 sm:px-12 py-3 select-none no-scrollbar snap-x snap-mandatory ${
            isDragging ? 'cursor-grabbing' : 'cursor-grab'
          }`}
          style={{ scrollBehavior: isDragging ? 'auto' : 'smooth' }}
        >
          {moviesList.map((movie) => {
            const isWatchlist = watchlistIds.includes(movie.id);
            return (
              <div 
                key={movie.id} 
                className="snap-start"
                style={{ pointerEvents: isDragging && hasMoved ? 'none' : 'auto' }}
              >
                <MovieCard
                  movie={movie}
                  onSelect={onSelectMovie}
                  onWatchTrailer={onWatchTrailer}
                  isWatchlist={isWatchlist}
                  onToggleWatchlist={onToggleWatchlist}
                />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
