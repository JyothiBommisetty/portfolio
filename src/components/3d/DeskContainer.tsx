import React, { useState, useCallback, useEffect } from 'react';
import { LoadingScreen } from './LoadingScreen';
import { AstraRoomIntro } from './AstraRoomIntro';

declare global {
  interface Window {
    AstraPortfolio?: {
      ready?: () => Promise<void> | void;
    };
    AstraRoom?: {
      returnToRoom?: () => void;
    };
  }
}

interface DeskContainerProps {
  children: (props: { onZoomOut: () => void }) => React.ReactNode;
}

type IntroPhase = 'loading' | 'astra' | 'portfolio';

function detectDestinationMode(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  if (params.get('portfolio') === '1' || params.get('embed') === '1') {
    return true;
  }
  // If opened inside Astra's #destination iframe even without ?portfolio=1, prevent intro loop
  try {
    if (window.self !== window.top && document.referrer.includes('/astra/')) {
      return true;
    }
  } catch {
    // Cross-origin frame check fallback
  }
  return false;
}

export const DeskContainer: React.FC<DeskContainerProps> = ({ children }) => {
  const isDestination = detectDestinationMode();
  const [phase, setPhase] = useState<IntroPhase>(() => {
    if (isDestination) return 'portfolio';
    try {
      if (sessionStorage.getItem('astraReturn') === '1') return 'astra';
    } catch {
      // Ignore storage read error
    }
    return 'loading';
  });

  const handleLoadingComplete = useCallback(() => {
    setPhase('astra');
  }, []);

  const handleReplayIntro = useCallback(() => {
    // If opened inside Astra's #destination iframe, use Astra's native back-to-CRT handoff
    try {
      const parentRoom = (window.parent as Window & { AstraRoom?: { returnToRoom?: () => void } }).AstraRoom;
      if (window.self !== window.top && parentRoom?.returnToRoom) {
        parentRoom.returnToRoom();
        return;
      }
    } catch {
      // Cross-origin parent: fall through to local replay
    }
    setPhase('astra');
  }, []);

  // Notify Astra's portfolio-ready.js once the actual portfolio view has mounted
  useEffect(() => {
    if (phase === 'portfolio') {
      window.AstraPortfolio?.ready?.();
    }
  }, [phase]);

  return (
    <div
      className={`relative w-full h-full overflow-clip ${
        phase === 'portfolio'
          ? 'bg-gradient-to-br from-[#fedfe8] via-[#fce7ed] to-[#fde2e8]'
          : 'bg-[#201b16]'
      }`}
    >
      {/* ── 1. Existing Illustration Loading Screen (Appears first on initial load) ── */}
      {phase === 'loading' && (
        <LoadingScreen onComplete={handleLoadingComplete} />
      )}

      {/* ── 2. Astra 3D Room Experience (Mounted after loading completes) ── */}
      {phase === 'astra' && <AstraRoomIntro />}

      {/* ── 3. Actual Portfolio Desktop OS (Rendered on destination route / after handoff) ── */}
      {phase === 'portfolio' && (
        <div className="absolute inset-0 z-10 opacity-100 pointer-events-auto">
          {children({ onZoomOut: handleReplayIntro })}
        </div>
      )}
    </div>
  );
};
