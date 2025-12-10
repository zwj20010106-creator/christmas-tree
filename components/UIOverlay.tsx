import React, { useState, useEffect } from 'react';
import { TEXT_CONTENT, THEME } from '../constants';

interface UIOverlayProps {
  isExploded: boolean;
  onToggle: () => void;
}

const UIOverlay: React.FC<UIOverlayProps> = ({ isExploded, onToggle }) => {
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setTimeout(() => setLoaded(true), 100);
  }, []);

  return (
    <div className={`absolute inset-0 pointer-events-none flex flex-col justify-between p-8 z-50 transition-opacity duration-1000 ${loaded ? 'opacity-100' : 'opacity-0'}`}>
      
      {/* Header */}
      <header className="flex flex-col items-center pt-8">
        <h1 
          className="font-serif text-4xl md:text-6xl text-transparent bg-clip-text bg-gradient-to-b from-yellow-200 to-yellow-600 tracking-widest drop-shadow-lg text-center"
          style={{ fontFamily: '"Cinzel", serif' }}
        >
          {TEXT_CONTENT.title}
        </h1>
        <div className="h-px w-24 bg-gradient-to-r from-transparent via-yellow-500 to-transparent my-4"></div>
        <p className="font-serif text-yellow-100/60 tracking-[0.3em] text-xs md:text-sm uppercase">
          {TEXT_CONTENT.subtitle}
        </p>
      </header>

      {/* Central Action Area (Bottom) */}
      <div className="flex flex-col items-center gap-4 mb-12 pointer-events-auto">
        <button 
            onClick={onToggle}
            className="group relative px-8 py-3 bg-emerald-950/40 backdrop-blur-sm border border-yellow-500/30 hover:border-yellow-500 hover:bg-emerald-900/60 transition-all duration-500 rounded-sm"
        >
            <span className="font-serif text-yellow-100 tracking-widest text-xs uppercase group-hover:text-white transition-colors">
                {isExploded ? "ASSEMBLE SIGNATURE" : "SCATTER ELEMENTS"}
            </span>
            <div className="absolute inset-0 border border-yellow-500/0 group-hover:border-yellow-500/50 scale-105 opacity-0 group-hover:opacity-100 transition-all duration-500"></div>
        </button>

        <p className="text-yellow-100/30 text-[10px] tracking-widest uppercase animate-pulse">
            {isExploded ? "Touch to Form Tree" : "Touch to Disperse"}
        </p>
      </div>

      {/* Decorative Corners */}
      <div className="absolute top-0 left-0 w-32 h-32 border-l border-t border-yellow-500/20 m-6"></div>
      <div className="absolute top-0 right-0 w-32 h-32 border-r border-t border-yellow-500/20 m-6"></div>
      <div className="absolute bottom-0 left-0 w-32 h-32 border-l border-b border-yellow-500/20 m-6"></div>
      <div className="absolute bottom-0 right-0 w-32 h-32 border-r border-b border-yellow-500/20 m-6"></div>
    </div>
  );
};

export default UIOverlay;