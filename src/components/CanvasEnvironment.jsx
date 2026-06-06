'use client';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, PerspectiveCamera, ContactShadows, CameraControls } from '@react-three/drei';
import { Suspense, useRef, useEffect } from 'react';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import * as THREE from 'three';

function CameraAnimator({ selectedMovieIndex, moviesCount }) {
  const controlsRef = useRef();
  const scrollYRef = useRef(0);

  useEffect(() => {
    const handleScroll = () => {
      scrollYRef.current = window.scrollY;
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useFrame(() => {
    if (!controlsRef.current) return;

    const cols = 5;
    const rowSpacing = 5.2;

    if (selectedMovieIndex !== null && selectedMovieIndex !== undefined) {
      // If a card is selected, lock onto it
      const row = Math.floor(selectedMovieIndex / cols);
      const targetY = -row * rowSpacing;
      
      const col = selectedMovieIndex % cols;
      const colSpacing = 3.6;
      const startX = (col - (cols - 1) / 2) * colSpacing;
      
      controlsRef.current.setLookAt(
        startX, targetY, 7, // zoom in closer on selection
        startX, targetY, 0,
        true
      );
    } else {
      // Free scroll logic
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight || 1;
      const scrollPct = scrollYRef.current / maxScroll;
      
      const rows = Math.ceil(moviesCount / cols);
      const maxGridHeight = Math.max(0, (rows - 1) * rowSpacing);
      
      const targetY = -scrollPct * maxGridHeight;

      // Bring camera closer to Z=12.2 to make movie cards fill the entire screen
      controlsRef.current.setLookAt(
        0, targetY, 12.2,
        0, targetY, 0,
        true
      );
    }
  });

  return <CameraControls ref={controlsRef} smoothTime={0.4} mouseButtons={{ left: 0, right: 0, middle: 0, wheel: 0 }} />;
}

export default function CanvasEnvironment({ children, selectedMovieIndex, moviesCount }) {
  return (
    <div className="absolute inset-0 bg-black z-0 pointer-events-auto">
      <Canvas shadows dpr={[1, 2]}>
        <PerspectiveCamera makeDefault position={[0, 0, 12.2]} fov={50} />
        <CameraAnimator selectedMovieIndex={selectedMovieIndex} moviesCount={moviesCount} />
        
        <color attach="background" args={['#050505']} />
        
        <ambientLight intensity={0.25} />
        <spotLight position={[10, 15, 10]} angle={0.25} penumbra={1} intensity={1.8} castShadow />
        <pointLight position={[-10, -10, -10]} intensity={1.2} color="#a855f7" />
        
        <Suspense fallback={null}>
          <Environment preset="city" />
          {children}
          <ContactShadows position={[0, -25, 0]} opacity={0.3} scale={80} blur={2.5} far={10} />
        </Suspense>

        <EffectComposer disableNormalPass>
          <Bloom luminanceThreshold={0.15} mipmapBlur intensity={1.2} />
          <Vignette eskil={false} offset={0.1} darkness={1.1} />
        </EffectComposer>
      </Canvas>
    </div>
  );
}
