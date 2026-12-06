import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { IntroScene } from './IntroScene';
import './intro.css';

interface DigitalTimeMachineProps {
  onComplete: () => void;
}

export const DigitalTimeMachine: React.FC<DigitalTimeMachineProps> = ({ onComplete }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const glRef = useRef<HTMLCanvasElement>(null);
  const css3dRef = useRef<HTMLDivElement>(null);
  const scanRef = useRef<HTMLDivElement>(null);
  const gradeRef = useRef<HTMLDivElement>(null);
  const dofRef = useRef<HTMLDivElement>(null);
  const vigRef = useRef<HTMLDivElement>(null);
  const grainRef = useRef<HTMLDivElement>(null);
  const flashRef = useRef<HTMLDivElement>(null);
  const uiRef = useRef<HTMLDivElement>(null);
  const skipRef = useRef<HTMLButtonElement>(null);
  const loaderRef = useRef<HTMLDivElement>(null);

  const [progress, setProgress] = useState<number>(0);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    if (
      !glRef.current ||
      !css3dRef.current ||
      !scanRef.current ||
      !gradeRef.current ||
      !dofRef.current ||
      !vigRef.current ||
      !grainRef.current ||
      !flashRef.current ||
      !uiRef.current ||
      !skipRef.current
    ) {
      return;
    }

    let isDisposed = false;
    let scene: IntroScene | null = null;

    try {
      scene = new IntroScene({
        glCanvas: glRef.current,
        cssContainer: css3dRef.current,
        scanOverlay: scanRef.current,
        gradeOverlay: gradeRef.current,
        dofOverlay: dofRef.current,
        vigOverlay: vigRef.current,
        grainOverlay: grainRef.current,
        flashOverlay: flashRef.current,
        uiOverlay: uiRef.current,
        skipButton: skipRef.current,
        onReveal: () => {
          onCompleteRef.current();
        },
      });
    } catch (err) {
      console.error('[3D Intro] Error initializing IntroScene:', err);
    }

    // Warmup progress animation matching prototype: advances smoothly to 100% in ~850ms, then fades loader
    let p = 0;
    const progressTimer = setInterval(() => {
      p = Math.min(1, p + 0.08);
      setProgress(p);

      if (p >= 1) {
        clearInterval(progressTimer);
        setTimeout(() => {
          if (isDisposed) return;
          if (loaderRef.current) {
            gsap.to(loaderRef.current, {
              opacity: 0,
              duration: 0.8,
              onComplete: () => {
                if (loaderRef.current) {
                  loaderRef.current.style.display = 'none';
                }
              },
            });
          }
          if (uiRef.current && skipRef.current) {
            gsap.to([uiRef.current, skipRef.current], {
              opacity: 1,
              duration: 1,
              delay: 0.4,
            });
          }
        }, 250);
      }
    }, 60);

    return () => {
      isDisposed = true;
      clearInterval(progressTimer);
      if (scene) {
        scene.dispose();
      }
    };
  }, []);

  return (
    <div className="dtm-container" ref={containerRef}>
      <div className="dtm-css3d" ref={css3dRef} />
      <canvas className="dtm-gl" ref={glRef} />
      <div className="dtm-grade" ref={gradeRef} />
      <div className="dtm-dof" ref={dofRef} />
      <div className="dtm-vig" ref={vigRef} />
      <div className="dtm-grain" ref={grainRef} />
      <div className="dtm-scan" ref={scanRef} />
      <div className="dtm-flash" ref={flashRef} />

      <button className="dtm-skip" ref={skipRef}>
        Skip intro
      </button>

      <div className="dtm-ui" ref={uiRef}>
        <h1>Welcome to my little digital world.</h1>
        <p>Click the monitor to enter</p>
      </div>

      <div className="dtm-loader" ref={loaderRef}>
        <div>Warming up the studio…</div>
        <div className="dtm-bar">
          <i style={{ width: `${Math.round(progress * 100)}%` }} />
        </div>
      </div>
    </div>
  );
};

export default DigitalTimeMachine;
