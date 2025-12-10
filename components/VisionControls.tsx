import React, { useEffect, useRef, useState } from 'react';
import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';

interface VisionControlsProps {
  setExploded: (exploded: boolean) => void;
  setHandRotation: (rotation: { x: number; y: number } | null) => void;
}

const VisionControls: React.FC<VisionControlsProps> = ({ setExploded, setHandRotation }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const lastVideoTime = useRef(-1);
  const requestRef = useRef<number>(0);

  useEffect(() => {
    let handLandmarker: HandLandmarker | null = null;
    let stream: MediaStream | null = null;

    const setupMediaPipe = async () => {
      try {
        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.9/wasm"
        );
        
        handLandmarker = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: `https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task`,
            delegate: "GPU"
          },
          runningMode: "VIDEO",
          numHands: 1
        });

        stream = await navigator.mediaDevices.getUserMedia({ video: true });
        
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.addEventListener("loadeddata", () => {
            setIsLoaded(true);
            predictWebcam();
          });
        }
      } catch (error) {
        console.error("Error initializing MediaPipe:", error);
      }
    };

    const predictWebcam = () => {
      if (videoRef.current && handLandmarker) {
        const currentTime = videoRef.current.currentTime;
        if (currentTime !== lastVideoTime.current) {
          lastVideoTime.current = currentTime;
          const startTimeMs = performance.now();
          const results = handLandmarker.detectForVideo(videoRef.current, startTimeMs);

          if (results.landmarks && results.landmarks.length > 0) {
            const landmarks = results.landmarks[0];
            
            // 1. Gesture Recognition
            // Heuristic: Check if fingers are extended (Tip further from wrist than PIP)
            // Landmarks: 0=Wrist, 
            // Thumb: 1-4, Index: 5-8, Middle: 9-12, Ring: 13-16, Pinky: 17-20
            
            const wrist = landmarks[0];
            
            // Function to check finger extension
            const isExtended = (tipIdx: number, pipIdx: number) => {
               const tip = landmarks[tipIdx];
               const pip = landmarks[pipIdx];
               const distTip = Math.sqrt(Math.pow(tip.x - wrist.x, 2) + Math.pow(tip.y - wrist.y, 2));
               const distPip = Math.sqrt(Math.pow(pip.x - wrist.x, 2) + Math.pow(pip.y - wrist.y, 2));
               return distTip > distPip; // Simple distance check
            };

            const fingersOpen = [
                isExtended(8, 6),   // Index
                isExtended(12, 10), // Middle
                isExtended(16, 14), // Ring
                isExtended(20, 18)  // Pinky
            ].filter(Boolean).length;

            const isThumbOpen = isExtended(4, 2);
            
            // Logic: 
            // 4+ Fingers extended = Open Hand -> SCATTER
            // < 2 Fingers extended = Fist/Closed -> TREE
            
            if (fingersOpen >= 3 || (fingersOpen >= 2 && isThumbOpen)) {
                setExploded(true);
            } else if (fingersOpen <= 1) {
                setExploded(false);
            }

            // 2. Hand Position Tracking for Rotation
            // Landmarks are normalized [0, 1]. x is left-right, y is top-down.
            // We map x (0..1) to Rotation Y (-PI..PI)
            // We map y (0..1) to Rotation X (-PI/4..PI/4)
            
            const centerX = landmarks[9].x; // Use middle finger mcp as approx center
            const centerY = landmarks[9].y;

            // Invert X because webcam is mirrored usually, but let's check. 
            // Usually moving hand right (screen left) should rotate object.
            // Let's map directly and adjust feel.
            const rotY = (centerX - 0.5) * 4; // +/- 2 radians
            const rotX = (centerY - 0.5) * 2; // +/- 1 radian

            setHandRotation({ x: rotX, y: rotY });

          } else {
             // No hand detected, reset rotation or keep last? 
             // Let's gently reset or null
             setHandRotation(null);
          }
        }
        requestRef.current = requestAnimationFrame(predictWebcam);
      }
    };

    setupMediaPipe();

    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
      if (stream) stream.getTracks().forEach(track => track.stop());
      if (handLandmarker) handLandmarker.close();
    };
  }, [setExploded, setHandRotation]);

  return (
    <div className="absolute top-4 right-4 z-50 opacity-50 hover:opacity-100 transition-opacity">
      <video 
        ref={videoRef} 
        autoPlay 
        playsInline 
        muted 
        className="w-32 h-24 object-cover rounded-lg border border-emerald-500/50 transform scale-x-[-1]" 
      />
      {!isLoaded && <div className="absolute inset-0 flex items-center justify-center text-[10px] text-emerald-200">Loading Vision...</div>}
    </div>
  );
};

export default VisionControls;