'use client';
import { useRef, useState, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';

export default function MovieCard3D({ movie, position, rotation, onClick, isSelected, onHover }) {
  const groupRef = useRef();
  const [hovered, setHovered] = useState(false);
  const [texture, setTexture] = useState(null);
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    if (!movie.poster) {
      setImageError(true);
      return;
    }
    
    // Use direct TMDB URL with cache-busting and a CORS-proxy fallback to resolve WebGL CORS issues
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
      (err) => {
        // Fallback to proxy if direct load fails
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
          () => {
            setImageError(true);
          }
        );
      }
    );
  }, [movie.poster]);

  // Smoothly animate scale and position based on hover/selected state
  useFrame((state, delta) => {
    const targetScale = isSelected ? 1.25 : hovered ? 1.08 : 1;
    groupRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.1);
    
    // Add subtle floating motion
    if (!isSelected) {
      groupRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 1.5 + position[0]) * 0.1;
    } else {
      groupRef.current.position.y = THREE.MathUtils.lerp(groupRef.current.position.y, position[1], 0.1);
    }
  });

  return (
    <group 
      ref={groupRef} 
      position={position} 
      rotation={rotation}
      onClick={(e) => { e.stopPropagation(); onClick && onClick(movie); }}
      onPointerOver={() => { setHovered(true); onHover && onHover(movie); }}
      onPointerOut={() => { setHovered(false); onHover && onHover(null); }}
    >
      <RoundedBox args={[3, 4.5, 0.2]} radius={0.1} smoothness={4}>
        <meshStandardMaterial 
          color={isSelected ? '#7c3aed' : hovered ? '#3b0764' : '#111'} 
          roughness={0.2}
          metalness={0.8}
        />
      </RoundedBox>

      {/* Render the poster image safely */}
      {texture && !imageError ? (
        <mesh position={[0, 0, 0.11]}>
          <planeGeometry args={[2.8, 4.3]} />
          <meshBasicMaterial map={texture} transparent />
        </mesh>
      ) : (
        <group position={[0, 0, 0.11]}>
          <mesh>
            <planeGeometry args={[2.8, 4.3]} />
            <meshBasicMaterial color="#1e1b4b" />
          </mesh>
          <Text
            position={[0, 0, 0.01]}
            fontSize={0.28}
            color="white"
            anchorX="center"
            anchorY="middle"
            maxWidth={2.6}
            textAlign="center"
          >
            {movie.title}
          </Text>
        </group>
      )}
    </group>
  );
}
