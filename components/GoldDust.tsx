import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { THEME } from '../constants';

const GoldDust: React.FC = () => {
  const count = 300;
  const mesh = useRef<THREE.InstancedMesh>(null);
  
  // Create random positions and speeds
  const particles = useMemo(() => {
    const temp = [];
    for (let i = 0; i < count; i++) {
      const t = Math.random() * 100;
      const factor = 20 + Math.random() * 100;
      const speed = 0.01 + Math.random() / 200;
      const xFactor = -20 + Math.random() * 40;
      const yFactor = -10 + Math.random() * 30;
      const zFactor = -20 + Math.random() * 40;
      temp.push({ t, factor, speed, xFactor, yFactor, zFactor, mx: 0, my: 0 });
    }
    return temp;
  }, [count]);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame((state) => {
    if (!mesh.current) return;

    particles.forEach((particle, i) => {
      let { t, factor, speed, xFactor, yFactor, zFactor } = particle;
      t = particle.t += speed / 2;
      const a = Math.cos(t) + Math.sin(t * 1) / 10;
      const b = Math.sin(t) + Math.cos(t * 2) / 10;
      const s = Math.max(1.5, Math.cos(t) * 5); // Pulsing scale

      dummy.position.set(
        (particle.mx + Math.cos(t) * xFactor) + Math.sin(t * 1) * 2,
        (particle.my + Math.sin(t) * yFactor) + (Math.cos(t * 2) * factor) / 10,
        (particle.mz !== undefined ? particle.mz : 0) + (Math.cos(t) * zFactor) + Math.cos(t * 3) * 2
      );
      
      // Keep them somewhat within bounds or wrap vertically
      if (dummy.position.y > 15) particle.my -= 20;
      if (dummy.position.y < -5) particle.my += 20;

      dummy.scale.set(s * 0.03, s * 0.03, s * 0.03);
      dummy.rotation.set(s * 5, s * 5, s * 5);
      dummy.updateMatrix();
      
      mesh.current.setMatrixAt(i, dummy.matrix);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, count]}>
      <dodecahedronGeometry args={[0.2, 0]} />
      <meshStandardMaterial 
        color={THEME.colors.gold} 
        emissive={THEME.colors.gold}
        emissiveIntensity={2}
        toneMapped={false}
        transparent
        opacity={0.8}
      />
    </instancedMesh>
  );
};

export default GoldDust;