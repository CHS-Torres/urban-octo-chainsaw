'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'framer-motion';

const FRAME_COUNT = 50;

export default function ChessBoardSequence() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  const [images, setImages] = useState<HTMLImageElement[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [progress, setProgress] = useState(0);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"]
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });

  // Preload Images
  useEffect(() => {
    let loadedCount = 0;
    const loadedImages: HTMLImageElement[] = [];

    const loadImages = async () => {
      for (let i = 0; i < FRAME_COUNT; i++) {
        const img = new Image();
        img.src = `/sequence/frame_${i}.webp`;
        await new Promise((resolve) => {
          img.onload = () => {
            loadedCount++;
            setProgress(Math.floor((loadedCount / FRAME_COUNT) * 100));
            resolve(null);
          };
          img.onerror = () => {
            // Handle error silently, mark as loaded to prevent getting stuck
            loadedCount++;
            resolve(null);
          };
        });
        loadedImages.push(img);
      }
      setImages(loadedImages);
      setLoaded(true);
    };

    loadImages();
  }, []);

  // Draw on Canvas
  useEffect(() => {
    if (!loaded || images.length === 0 || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    let animationFrameId: number;

    const render = () => {
      const p = smoothProgress.get();
      // Calculate current frame index (0 to 49)
      const frameIndex = Math.min(
        FRAME_COUNT - 1,
        Math.max(0, Math.floor(p * FRAME_COUNT))
      );
      
      const img = images[frameIndex];
      
      if (img && img.complete && img.naturalWidth > 0) {
        // Draw background to ensure seamless blending
        ctx.fillStyle = '#050505';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // Draw image with object-fit: contain logic preserving 16:9
        const canvasRatio = canvas.width / canvas.height;
        const imgRatio = 16 / 9;
        
        let drawWidth, drawHeight, offsetX, offsetY;

        if (canvasRatio > imgRatio) {
          drawHeight = canvas.height;
          drawWidth = drawHeight * imgRatio;
          offsetX = (canvas.width - drawWidth) / 2;
          offsetY = 0;
        } else {
          drawWidth = canvas.width;
          drawHeight = drawWidth / imgRatio;
          offsetX = 0;
          offsetY = (canvas.height - drawHeight) / 2;
        }

        ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
      } else {
        // Fallback: just draw the background if no valid image
        ctx.fillStyle = '#050505';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      
      animationFrameId = requestAnimationFrame(render);
    };

    // Initial render
    render();

    const handleResize = () => {
      // Set actual canvas size to match display size for high DPI
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      // Force an immediate render on resize
      render();
    };

    window.addEventListener('resize', handleResize);
    handleResize();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, [loaded, images, smoothProgress]);

  // Storytelling Beats Opacity & Transform mappings
  // Fade in first 10%, stay fully visible through middle, fade out over last 10%

  // Beat A: 0% - 20%
  const beatAOpacity = useTransform(smoothProgress, [0, 0.02, 0.18, 0.20], [0, 1, 1, 0]);
  const beatAY = useTransform(smoothProgress, [0, 0.02, 0.18, 0.20], [20, 0, 0, 20]);

  // Beat B: 25% - 45%
  const beatBOpacity = useTransform(smoothProgress, [0.25, 0.27, 0.43, 0.45], [0, 1, 1, 0]);
  const beatBY = useTransform(smoothProgress, [0.25, 0.27, 0.43, 0.45], [20, 0, 0, 20]);

  // Beat C: 50% - 70%
  const beatCOpacity = useTransform(smoothProgress, [0.50, 0.52, 0.68, 0.70], [0, 1, 1, 0]);
  const beatCY = useTransform(smoothProgress, [0.50, 0.52, 0.68, 0.70], [20, 0, 0, 20]);

  // Beat D: 75% - 95%
  // Stays visible at the end
  const beatDOpacity = useTransform(smoothProgress, [0.75, 0.77, 0.95, 1.0], [0, 1, 1, 1]); 
  const beatDY = useTransform(smoothProgress, [0.75, 0.77, 0.95, 1.0], [20, 0, 0, 0]);

  // Scroll Indicator Opacity
  const scrollIndicatorOpacity = useTransform(smoothProgress, [0, 0.1], [1, 0]);

  return (
    <>
      {/* Loading Screen */}
      <div 
        className={`loading-screen text-center ${loaded ? 'opacity-0 pointer-events-none' : 'opacity-100 pointer-events-auto'}`}
      >
        <div className="spinner mx-auto"></div>
        <h2 className="font-cinzel text-white/90 text-2xl mb-4 tracking-widest uppercase">Preparing the Board...</h2>
        <div className="w-64 h-1 bg-[#1C1C2E] mx-auto rounded overflow-hidden">
          <div 
            className="h-full bg-[#C9A84C] transition-all duration-300 ease-out"
            style={{ width: `${progress}%` }}
          ></div>
        </div>
      </div>

      {/* 400vh container to allow scroll */}
      <div ref={containerRef} className="relative w-full bg-[#050505]" style={{ height: '400vh' }}>
        
        {/* Sticky viewport container */}
        <div className="sticky top-0 h-screen w-full overflow-hidden flex items-center justify-center bg-[#050505]">
          
          <canvas
            ref={canvasRef}
            className="absolute inset-0 w-full h-full pointer-events-none"
          />

          {/* Overlays Container */}
          <div className="absolute inset-0 w-full h-full max-w-7xl mx-auto px-6 pointer-events-none flex flex-col justify-center">
            
            {/* Beat A — 0–20% Scroll (Centered) */}
            <motion.div 
              className="absolute inset-0 flex flex-col items-center justify-center text-center"
              style={{ opacity: beatAOpacity, y: beatAY }}
            >
              <h1 className="font-cinzel text-5xl md:text-8xl text-white/90 mb-6 drop-shadow-2xl">Every Move Matters</h1>
              <p className="font-inter text-lg md:text-xl text-white/60 tracking-widest uppercase max-w-2xl mx-auto">
                Strategy. Discipline. Excellence.
              </p>
            </motion.div>

            {/* Beat B — 25–45% Scroll (Left aligned) */}
            <motion.div 
              className="absolute inset-y-0 left-0 flex flex-col justify-center max-w-2xl px-6 md:px-12"
              style={{ opacity: beatBOpacity, y: beatBY }}
            >
              <h2 className="font-cinzel text-4xl md:text-7xl text-white/90 mb-6 leading-tight drop-shadow-2xl">Learn to<br/>Think</h2>
              <p className="font-inter text-base md:text-lg font-medium text-[#5b6670] leading-relaxed">
                Chess builds pattern recognition, tactical discipline, and the ability to see ten moves ahead — skills that transfer to everything.
              </p>
            </motion.div>

            {/* Beat C — 50–70% Scroll (Right aligned) */}
            <motion.div 
              className="absolute inset-y-0 right-0 flex flex-col justify-center items-end text-right max-w-2xl px-6 md:px-12"
              style={{ opacity: beatCOpacity, y: beatCY }}
            >
              <h2 className="font-cinzel text-4xl md:text-7xl text-white/90 mb-6 leading-tight drop-shadow-2xl">Compete at<br/>Every Level</h2>
              <p className="font-inter text-base md:text-xl font-bold text-[#3f4448] leading-relaxed">
                From your very first opening to varsity tournament play — every student has a place at this board.
              </p>
            </motion.div>

            {/* Beat D — 75–95% Scroll (Centered, CTA) */}
            <motion.div 
              className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-auto"
              style={{ opacity: beatDOpacity, y: beatDY }}
            >
              <h2 className="font-cinzel text-5xl md:text-8xl text-white/90 mb-6 drop-shadow-2xl">Your Opening Move</h2>
              <p className="font-inter text-lg md:text-xl text-white/60 mb-12 tracking-wide">
                Join the chess club. The board is set. The clock is running.
              </p>
              <button className="group relative px-8 py-4 border border-[#C9A84C] text-[#C9A84C] overflow-hidden transition-colors duration-300 hover:text-[#050505]">
                <span className="relative z-10 font-inter tracking-wider uppercase text-sm font-semibold">Join the Club &rarr;</span>
                <div className="absolute inset-0 bg-[#C9A84C] transform scale-y-0 origin-bottom group-hover:scale-y-100 transition-transform duration-300 ease-out"></div>
              </button>
            </motion.div>
          </div>

          {/* Scroll Indicator */}
          <motion.div 
            className="absolute bottom-12 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 pointer-events-none"
            style={{ opacity: scrollIndicatorOpacity }}
          >
            <span className="font-inter text-xs text-[#C9A84C] tracking-widest uppercase opacity-80">Scroll to Explore</span>
            <motion.div 
              className="w-px h-12 bg-gradient-to-b from-[#C9A84C] to-transparent"
              animate={{ y: [0, 10, 0] }}
              transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
            />
          </motion.div>

        </div>
      </div>
    </>
  );
}
