import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { THEME } from '../constants';

interface LuxuryTreeProps {
  isExploded: boolean;
}

// Configuration for tree layers
const LAYERS = [
  { y: 1.0, h: 2.2, rBot: 3.5, rTop: 2.2 },
  { y: 3.0, h: 2.0, rBot: 2.6, rTop: 1.6 },
  { y: 4.8, h: 1.8, rBot: 1.8, rTop: 0.8 },
  { y: 6.2, h: 1.5, rBot: 1.0, rTop: 0.1 },
];

const FOLIAGE_COUNT = 2500;
const ORNAMENT_COUNT = 150;
const GIFT_COUNT = 40;

// Helper to generate random point in sphere
const getRandomSpherePoint = (radius: number) => {
  const u = Math.random();
  const v = Math.random();
  const theta = 2 * Math.PI * u;
  const phi = Math.acos(2 * v - 1);
  const r = Math.cbrt(Math.random()) * radius;
  return new THREE.Vector3(
    r * Math.sin(phi) * Math.cos(theta),
    r * Math.sin(phi) * Math.sin(theta),
    r * Math.cos(phi)
  );
};

// Create a 5-pointed star shape
const createStarShape = (outerRadius: number, innerRadius: number) => {
  const shape = new THREE.Shape();
  const points = 5;
  for (let i = 0; i < points * 2; i++) {
    const angle = (i * Math.PI) / points;
    const radius = i % 2 === 0 ? outerRadius : innerRadius;
    const x = Math.sin(angle) * radius;
    const y = Math.cos(angle) * radius;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return shape;
};

const LuxuryTree: React.FC<LuxuryTreeProps> = ({ isExploded }) => {
  const foliageRef = useRef<THREE.InstancedMesh>(null);
  const ornamentRef = useRef<THREE.InstancedMesh>(null);
  const giftRef = useRef<THREE.InstancedMesh>(null);
  const starRef = useRef<THREE.Group>(null);
  const groupRef = useRef<THREE.Group>(null);

  // --- Data Generation ---
  const { foliageData, ornamentData, giftData } = useMemo(() => {
    const fData = [];
    const oData = [];
    const gData = [];

    // 1. Generate Foliage Particles
    for (let i = 0; i < FOLIAGE_COUNT; i++) {
      const layer = LAYERS[Math.floor(Math.random() * LAYERS.length)];
      
      const hRel = Math.random();
      const y = layer.y - (layer.h/2) + (hRel * layer.h);
      
      const rAtH = THREE.MathUtils.lerp(layer.rBot, layer.rTop, hRel);
      const r = Math.random() * rAtH; 
      const rFinal = Math.random() > 0.3 ? rAtH * (0.9 + Math.random()*0.2) : r; 

      const theta = Math.random() * Math.PI * 2;
      const treePos = new THREE.Vector3(
        rFinal * Math.cos(theta),
        y,
        rFinal * Math.sin(theta)
      );

      const scatterPos = getRandomSpherePoint(15);
      scatterPos.y += 5; 

      const rotation = new THREE.Euler(Math.random() * 0.5, -theta, Math.random() * 0.5);
      const scatterRot = new THREE.Euler(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);

      fData.push({ treePos, scatterPos, treeRot: rotation, scatterRot, scale: 0.15 + Math.random() * 0.2 });
    }

    // 2. Generate Ornaments (Spheres)
    for (let i = 0; i < ORNAMENT_COUNT; i++) {
      const layer = LAYERS[Math.floor(Math.random() * LAYERS.length)];
      const hRel = Math.random();
      const y = layer.y - (layer.h/2) + (hRel * layer.h);
      const rAtH = THREE.MathUtils.lerp(layer.rBot, layer.rTop, hRel);
      
      const theta = Math.random() * Math.PI * 2;
      const treePos = new THREE.Vector3(
        (rAtH + 0.2) * Math.cos(theta),
        y,
        (rAtH + 0.2) * Math.sin(theta)
      );

      const scatterPos = getRandomSpherePoint(12);
      scatterPos.y += 5;

      oData.push({ 
        treePos, 
        scatterPos, 
        scale: 0.25 + Math.random() * 0.2,
        color: Math.random() > 0.6 ? THEME.colors.gold : THEME.colors.champagneGold
      });
    }

    // 3. Generate Gifts (Boxes) - Heavier, lower down, saturated
    for (let i = 0; i < GIFT_COUNT; i++) {
        // Mostly bottom 2 layers
        const layerIdx = Math.random() > 0.7 ? 1 : 0; 
        const layer = LAYERS[layerIdx];
        
        const hRel = Math.random();
        const y = layer.y - (layer.h/2) + (hRel * layer.h);
        const rAtH = THREE.MathUtils.lerp(layer.rBot, layer.rTop, hRel);

        // Place slightly embedded or sticking out
        const theta = Math.random() * Math.PI * 2;
        const treePos = new THREE.Vector3(
            (rAtH + 0.3) * Math.cos(theta),
            y,
            (rAtH + 0.3) * Math.sin(theta)
        );

        // Scatter positions are lower/closer to center for heavy objects
        const scatterPos = getRandomSpherePoint(8); 
        scatterPos.y += 2; // Closer to ground

        // Random saturated colors
        const colors = [THEME.colors.red, THEME.colors.gold, THEME.colors.emerald];
        const color = colors[Math.floor(Math.random() * colors.length)];

        gData.push({
            treePos,
            scatterPos,
            scale: 0.4 + Math.random() * 0.3, // Bigger than ornaments
            rotation: new THREE.Euler(Math.random(), Math.random(), Math.random()),
            color
        });
    }

    return { foliageData: fData, ornamentData: oData, giftData: gData };
  }, []);

  // --- Animation Loop ---
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const dummyColor = useMemo(() => new THREE.Color(), []);
  const starShape = useMemo(() => createStarShape(0.8, 0.4), []);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    
    // Get target mix value (0 = Tree, 1 = Exploded)
    const targetMix = isExploded ? 1 : 0;
    
    if (groupRef.current) {
        if (groupRef.current.userData.mix === undefined) groupRef.current.userData.mix = 1;
        // Lerp mix value
        groupRef.current.userData.mix = THREE.MathUtils.lerp(groupRef.current.userData.mix, targetMix, 0.02);
        groupRef.current.rotation.y += 0.001;
    }
    
    const mix = groupRef.current?.userData.mix || (isExploded ? 1 : 0);

    // 1. Update Foliage
    if (foliageRef.current) {
      foliageData.forEach((data, i) => {
        const pos = new THREE.Vector3().lerpVectors(data.treePos, data.scatterPos, mix);
        if (mix > 0.1) {
            pos.y += Math.sin(t + i) * 0.02 * mix;
            pos.x += Math.cos(t * 0.5 + i) * 0.02 * mix;
        }
        dummy.rotation.set(
            THREE.MathUtils.lerp(data.treeRot.x, data.scatterRot.x, mix),
            THREE.MathUtils.lerp(data.treeRot.y, data.scatterRot.y + t * 0.5, mix),
            THREE.MathUtils.lerp(data.treeRot.z, data.scatterRot.z, mix)
        );
        dummy.position.copy(pos);
        const s = THREE.MathUtils.lerp(data.scale, 0, mix * 0.8);
        dummy.scale.set(s, s, s);
        dummy.updateMatrix();
        foliageRef.current!.setMatrixAt(i, dummy.matrix);
      });
      foliageRef.current.instanceMatrix.needsUpdate = true;
    }

    // 2. Update Ornaments
    if (ornamentRef.current) {
      ornamentData.forEach((data, i) => {
        const pos = new THREE.Vector3().lerpVectors(data.treePos, data.scatterPos, mix);
        if (mix > 0.1) pos.y += Math.sin(t * 1.5 + i) * 0.05 * mix;
        
        dummy.position.copy(pos);
        dummy.rotation.set(t, t, 0);
        const s = THREE.MathUtils.lerp(data.scale, 0, mix * 0.5);
        dummy.scale.set(s, s, s);
        dummy.updateMatrix();
        ornamentRef.current!.setMatrixAt(i, dummy.matrix);
        ornamentRef.current!.setColorAt(i, dummyColor.set(data.color));
      });
      ornamentRef.current.instanceMatrix.needsUpdate = true;
      if (ornamentRef.current.instanceColor) ornamentRef.current.instanceColor.needsUpdate = true;
    }

    // 3. Update Gifts (New)
    if (giftRef.current) {
        giftData.forEach((data, i) => {
          const pos = new THREE.Vector3().lerpVectors(data.treePos, data.scatterPos, mix);
          
          if (mix > 0.1) {
              pos.y += Math.sin(t * 0.5 + i) * 0.01 * mix;
              pos.rotation = new THREE.Euler(
                data.rotation.x + t * 0.1,
                data.rotation.y + t * 0.1,
                data.rotation.z
              );
          } else {
             dummy.rotation.copy(data.rotation);
          }

          if (mix > 0.1) {
             dummy.rotation.set(data.rotation.x + t * 0.2, data.rotation.y + t * 0.2, data.rotation.z);
          } else {
             dummy.rotation.copy(data.rotation);
          }
          
          dummy.position.copy(pos);
          const s = THREE.MathUtils.lerp(data.scale, 0, mix * 0.3); // Maintain more size
          dummy.scale.set(s, s, s);
          
          dummy.updateMatrix();
          giftRef.current!.setMatrixAt(i, dummy.matrix);
          giftRef.current!.setColorAt(i, dummyColor.set(data.color));
        });
        giftRef.current.instanceMatrix.needsUpdate = true;
        if (giftRef.current.instanceColor) giftRef.current.instanceColor.needsUpdate = true;
    }

    // 4. Update Star Topper
    if (starRef.current) {
        const treeY = 7.5;
        const scatterY = 15;
        starRef.current.position.y = THREE.MathUtils.lerp(treeY, scatterY, mix);
        starRef.current.scale.setScalar(1 - mix * 0.5);
        starRef.current.rotation.y = t * 0.5;
        starRef.current.rotation.z = Math.sin(t) * 0.1; // Gentle rock
    }
  });

  return (
    <group ref={groupRef} position={[0, -3, 0]}>
      {/* Base */}
      <mesh position={[0, 0, 0]} receiveShadow scale={isExploded ? 0 : 1} transition="scale 1s">
        <cylinderGeometry args={[1.5, 2, 1, 32]} />
        <meshStandardMaterial color="#1a1a1a" metalness={0.8} roughness={0.2} />
      </mesh>

      {/* Foliage - Brightness Increased */}
      <instancedMesh ref={foliageRef} args={[undefined, undefined, FOLIAGE_COUNT]} castShadow receiveShadow>
        <tetrahedronGeometry args={[1, 0]} />
        <meshPhysicalMaterial 
          color="#005C42" 
          emissive="#008a63"
          emissiveIntensity={0.6}
          metalness={0.6}
          roughness={0.2}
          reflectivity={1}
          clearcoat={1}
        />
      </instancedMesh>

      {/* Ornaments */}
      <instancedMesh ref={ornamentRef} args={[undefined, undefined, ORNAMENT_COUNT]} castShadow>
        <sphereGeometry args={[1, 32, 32]} />
        <meshPhysicalMaterial metalness={1} roughness={0.1} clearcoat={1} envMapIntensity={2} />
      </instancedMesh>

      {/* Gifts (New Layer) */}
      <instancedMesh ref={giftRef} args={[undefined, undefined, GIFT_COUNT]} castShadow>
         <boxGeometry args={[1, 1, 1]} />
         <meshStandardMaterial roughness={0.3} metalness={0.5} />
      </instancedMesh>

      {/* Star Topper (Updated Shape) */}
      <group ref={starRef}>
        <mesh castShadow>
            <extrudeGeometry args={[starShape, { depth: 0.2, bevelEnabled: true, bevelThickness: 0.1, bevelSize: 0.05, bevelSegments: 2 }]} />
            <meshStandardMaterial 
                color={THEME.colors.gold}
                emissive={THEME.colors.gold}
                emissiveIntensity={2}
                toneMapped={false}
                metalness={1}
                roughness={0.1}
            />
        </mesh>
        <Sparkles count={30} scale={5} size={8} speed={0.4} opacity={1} color={THEME.colors.champagneGold} />
      </group>
    </group>
  );
};

export default LuxuryTree;