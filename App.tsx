import React, { Suspense, useState, useCallback } from 'react';
import { Canvas } from '@react-three/fiber';
import { Loader } from '@react-three/drei';
import World from './components/World';
import UIOverlay from './components/UIOverlay';
import VisionControls from './components/VisionControls';
import { THEME } from './constants';

const App: React.FC = () => {
  const [isExploded, setIsExploded] = useState(true); // Start scattered
  const [handRotation, setHandRotation] = useState<{x: number, y: number} | null>(null);

  const toggleExplode = useCallback(() => {
    setIsExploded((prev) => !prev);
  }, []);

  const setExplodedState = useCallback((state: boolean) => {
     setIsExploded(state);
  }, []);

  return (
    <div className="relative w-full h-full bg-black">
      <UIOverlay isExploded={isExploded} onToggle={toggleExplode} />
      <VisionControls setExploded={setExplodedState} setHandRotation={setHandRotation} />
      
      <div className="absolute inset-0 z-0">
        <Canvas
          shadows
          dpr={[1, 2]}
          gl={{ 
            antialias: false, 
            toneMapping: 3, // ACESFilmic
            toneMappingExposure: 1.2
          }}
        >
          <Suspense fallback={null}>
             <color attach="background" args={[THEME.colors.background]} />
             <fog attach="fog" args={[THEME.colors.background, 10, 40]} />
             <World 
                isExploded={isExploded} 
                onToggle={toggleExplode} 
                handRotation={handRotation}
             />
          </Suspense>
        </Canvas>
      </div>

      <Loader 
        containerStyles={{
            backgroundColor: THEME.colors.background,
        }}
        innerStyles={{
            backgroundColor: 'transparent',
            border: `1px solid ${THEME.colors.gold}`,
            width: '200px',
        }}
        barStyles={{
            backgroundColor: THEME.colors.gold,
            height: '2px',
        }}
        dataStyles={{
            color: THEME.colors.gold,
            fontFamily: '"Cinzel", serif',
            fontSize: '12px',
            letterSpacing: '0.2em'
        }}
      />
    </div>
  );
};

export default App;