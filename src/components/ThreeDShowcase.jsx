'use client';
import { Canvas, useFrame } from '@react-three/fiber';
import { PerspectiveCamera, Environment, ContactShadows, RoundedBox } from '@react-three/drei';
import { Suspense, useRef, useState, useEffect } from 'react';
import * as THREE from 'three';

function ShowcaseCard({ movie, angle, radius, onSelect, onHoverActive }) {
  const meshRef = useRef();
  const [hovered, setHovered] = useState(false);
  const [texture, setTexture] = useState(null);
  const [imageError, setImageError] = useState(false);

  // Position on circle ring
  const x = radius * Math.sin(angle);
  const z = radius * Math.cos(angle);

  useEffect(() => {
    if (!movie.poster) {
      setImageError(true);
      return;
    }
    const directUrl = `${movie.poster}?cors=true`;
    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin('anonymous');
    loader.load(
      directUrl,
      (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        setTexture(tex);
        setImageError(false);
      },
      undefined,
      () => {
        // Fallback to weserv proxy
        const fallbackUrl = `https://images.weserv.nl/?url=${encodeURIComponent(movie.poster)}`;
        const fallbackLoader = new THREE.TextureLoader();
        fallbackLoader.setCrossOrigin('anonymous');
        fallbackLoader.load(
          fallbackUrl,
          (fallbackTex) => {
            fallbackTex.colorSpace = THREE.SRGBColorSpace;
            setTexture(fallbackTex);
            setImageError(false);
          },
          undefined,
          () => setImageError(true)
        );
      }
    );
  }, [movie.poster]);

  useFrame((state) => {
    if (!meshRef.current) return;
    // Hover scale bounce animation
    const targetScale = hovered ? 1.15 : 1.0;
    meshRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.1);
    
    // Add subtle bobbing y-motion
    meshRef.current.position.y = Math.sin(state.clock.elapsedTime * 2 + angle) * 0.12;
  });

  return (
    <group
      ref={meshRef}
      position={[x, 0, z]}
      rotation={[0, angle, 0]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(movie);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        onHoverActive(true);
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        setHovered(false);
        onHoverActive(false);
      }}
    >
      <RoundedBox args={[2.2, 3.3, 0.15]} radius={0.06} smoothness={4}>
        <meshStandardMaterial
          color={hovered ? '#c084fc' : '#1e1b4b'}
          roughness={0.2}
          metalness={0.8}
        />
      </RoundedBox>

      {texture && !imageError ? (
        <mesh position={[0, 0, 0.08]}>
          <planeGeometry args={[2.0, 3.1]} />
          <meshBasicMaterial map={texture} transparent />
        </mesh>
      ) : (
        <mesh position={[0, 0, 0.08]}>
          <planeGeometry args={[2.0, 3.1]} />
          <meshBasicMaterial color="#312e81" />
        </mesh>
      )}
    </group>
  );
}

function RotatingRing({ moviesList, onSelect }) {
  const ringRef = useRef();
  const [isSlowed, setIsSlowed] = useState(false);
  const radius = 5.2;

  useFrame(() => {
    if (!ringRef.current) return;
    // Rotate ring slowly, slowing down even further when a card is hovered
    const speed = isSlowed ? 0.0008 : 0.0035;
    ringRef.current.rotation.y += speed;
  });

  return (
    <group ref={ringRef} position={[0, -0.2, 0]}>
      {moviesList.map((movie, i) => {
        const angle = (i / moviesList.length) * Math.PI * 2;
        return (
          <ShowcaseCard
            key={movie.id}
            movie={movie}
            angle={angle}
            radius={radius}
            onSelect={onSelect}
            onHoverActive={setIsSlowed}
          />
        );
      })}
    </group>
  );
}

export default function ThreeDShowcase({ moviesList = [], onSelectMovie }) {
  const list = moviesList.slice(0, 6); // Renders up to 6 featured movies in the ring
  if (list.length === 0) return null;

  return (
    <div className="w-full h-[360px] relative overflow-hidden bg-gradient-to-b from-purple-950/20 to-zinc-950/40 rounded-3xl border border-purple-500/10 shadow-inner">
      {/* Background neon orb glows */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-purple-600/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-blue-600/5 rounded-full blur-[120px] pointer-events-none" />

      <Canvas shadows dpr={[1, 1.5]} camera={{ position: [0, 1.5, 7.5], fov: 42 }}>
        <PerspectiveCamera makeDefault position={[0, 1.3, 7.5]} fov={42} />
        
        <ambientLight intensity={0.4} />
        <pointLight position={[10, 10, 10]} intensity={1.5} color="#c084fc" />
        <pointLight position={[-10, 5, -10]} intensity={0.6} color="#60a5fa" />
        <directionalLight position={[0, 10, 0]} intensity={0.8} />

        <Suspense fallback={null}>
          <RotatingRing moviesList={list} onSelect={onSelectMovie} />
          <Environment preset="city" />
          <ContactShadows position={[0, -2.2, 0]} opacity={0.4} scale={15} blur={1.8} far={4} />
        </Suspense>
      </Canvas>

      {/* Floating Interactive Prompt */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 pointer-events-none bg-black/60 border border-purple-500/20 px-4 py-1.5 rounded-full backdrop-blur-md flex items-center gap-2">
        <span className="animate-pulse w-2 h-2 rounded-full bg-purple-500" />
        <span className="text-[10px] uppercase font-bold tracking-widest text-purple-300">
          Drag / Orbit ring or hover to inspect featured releases
        </span>
      </div>
    </div>
  );
}
