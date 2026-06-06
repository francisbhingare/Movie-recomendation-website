'use client';
import { useRef } from 'react';
import MovieCard3D from './MovieCard3D';

export default function GenreCarousel({ movies, onSelectMovie, selectedMovie, onHoverMovie }) {
  const groupRef = useRef();
  
  // Set columns to 5 to span the entire screen width from edge to edge
  const cols = 5;
  const colSpacing = 3.6;
  const rowSpacing = 5.2;

  return (
    <group ref={groupRef}>
      {movies.map((movie, i) => {
        const col = i % cols;
        const row = Math.floor(i / cols);
        
        // Horizontal position centered around x=0
        const x = (col - (cols - 1) / 2) * colSpacing;
        
        // Vertical position going down as rows increase
        const y = -row * rowSpacing;
        
        // Curve the columns slightly backwards on the sides for an IMAX screen feel
        const z = -Math.pow(x, 2) * 0.05;
        
        // Point the side cards slightly towards the center
        const rotY = -x * 0.035;
        
        const isSelected = selectedMovie?.id === movie.id;
        
        let position = [x, y, z];
        let rotation = [0, rotY, 0];
        
        if (isSelected) {
          // Bring the selected card closer to the camera and reset rotation
          position = [x, y, z + 2.5];
          rotation = [0, 0, 0];
        }
 
        return (
          <MovieCard3D 
            key={movie.id} 
            movie={movie} 
            position={position}
            rotation={rotation}
            onClick={onSelectMovie}
            isSelected={isSelected}
            onHover={onHoverMovie}
          />
        );
      })}
    </group>
  );
}
