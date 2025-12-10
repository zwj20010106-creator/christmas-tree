import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { PerspectiveCamera, OrbitControls, Environment, ContactShadows } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette, Noise } from '@react-three/postprocessing';
import * as THREE from 'three';
import LuxuryTree from './LuxuryTree';
import GoldDust from './GoldDust';
import { THEME } from '../constants';

interface WorldProps {
  isExploded: boolean;
  onToggle: () => void;
  handRotation: { x: number; y: number } | null;
}

const World: React.FC<WorldProps> = ({ isExploded, onToggle, handRotation }) => {
  const groupRef = useRef<THREE.Group>(null);

  useFrame(() => {
    if (groupRef.current) {
        if (handRotation) {
            // Smoothly interpolate to hand rotation
            groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, handRotation.y, 0.1);
            groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, handRotation.x, 0.1);
        } else {
            // Gently return to 0 or maintain last? Let's return to 0 x and standard Y behavior
            groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, 0, 0.05);
            // Don't auto-reset Y, let the tree logic handle its own spin or just stay put
        }
    }
  });

  return (
    <>
      <PerspectiveCamera makeDefault position={[12, 6, 12]} fov={45} />
      <OrbitControls 
        enablePan={false} 
        enableZoom={true} 
        minDistance={8} 
        maxDistance={25}
        maxPolarAngle={Math.PI / 1.9}
        autoRotate={isExploded && !handRotation} // Disable auto rotate if hand is controlling
        autoRotateSpeed={0.3}
      />

      {/* Lighting - Dramatic Cinematic Setup */}
      <ambientLight intensity={0.2} color={THEME.colors.emeraldHighlight} />
      
      {/* Key Light - Warm Gold */}
      <spotLight 
        position={[10, 15, 10]} 
        angle={0.4} 
        penumbra={1} 
        intensity={200} 
        castShadow 
        shadow-bias={-0.0001}
        color={THEME.colors.champagneGold}
      />

      {/* Rim Light - Cool Emerald */}
      <spotLight 
        position={[-10, 10, -5]} 
        angle={0.5} 
        penumbra={1} 
        intensity={150} 
        color="#00ffaa" 
      />

      {/* Fill Light - Low warm */}
      <pointLight position={[0, 2, 5]} intensity={10} color={THEME.colors.gold} distance={10} />

      <Environment preset="city" background={false} />
      
      {/* The Stage - Controlled by Hand Rotation */}
      <group ref={groupRef} position={[0, -2, 0]}> 
        <group onClick={(e) => { e.stopPropagation(); onToggle(); }}>
            <LuxuryTree isExploded={isExploded} />
            <GoldDust />
        </group>
        
        {/* Floor Reflections */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]} receiveShadow>
          <planeGeometry args={[100, 100]} />
          <meshStandardMaterial 
            color="#050505"
            roughness={0.05}
            metalness={0.9}
            envMapIntensity={1.5}
          />
        </mesh>
      </group>

      {/* Post Processing for the "Glow" */}
      <EffectComposer disableNormalPass>
        <Bloom 
            luminanceThreshold={0.6} 
            mipmapBlur 
            intensity={1.2} 
            radius={0.5}
        />
        <Vignette eskil={false} offset={0.1} darkness={1.1} />
        <Noise opacity={0.02} />
      </EffectComposer>
    </>
  );
};

export default World;