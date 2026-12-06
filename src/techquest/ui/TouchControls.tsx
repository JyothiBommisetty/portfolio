import React, { useRef, useState } from 'react';
import { Hand } from 'lucide-react';
import { JoystickVector } from '../scene/IsometricWorld';

interface TouchControlsProps {
  joystickRef: React.MutableRefObject<JoystickVector>;
  canInteract: boolean;
  interactLabel?: string;
  onInteractPress: () => void;
}

export const TouchControls: React.FC<TouchControlsProps> = ({
  joystickRef,
  canInteract,
  interactLabel,
  onInteractPress,
}) => {
  const padRef = useRef<HTMLDivElement>(null);
  const activePointerId = useRef<number | null>(null);
  const [knobOffset, setKnobOffset] = useState({ x: 0, y: 0 });
  const maxRadius = 36;

  const updateFromClientPoint = (clientX: number, clientY: number) => {
    const rect = padRef.current?.getBoundingClientRect();
    if (!rect) return;
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxRadius) {
      dx = (dx / dist) * maxRadius;
      dy = (dy / dist) * maxRadius;
    }
    setKnobOffset({ x: dx, y: dy });
    joystickRef.current = { x: dx / maxRadius, y: dy / maxRadius };
  };

  const resetPad = () => {
    activePointerId.current = null;
    setKnobOffset({ x: 0, y: 0 });
    joystickRef.current = { x: 0, y: 0 };
  };

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-3 px-4 sm:px-6 z-30 flex items-end justify-between">
      {/* Left: Circular Warm Walnut Virtual Joystick / D-Pad */}
      <div
        ref={padRef}
        onPointerDown={(e) => {
          e.preventDefault();
          e.currentTarget.setPointerCapture(e.pointerId);
          activePointerId.current = e.pointerId;
          updateFromClientPoint(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          if (activePointerId.current !== e.pointerId) return;
          updateFromClientPoint(e.clientX, e.clientY);
        }}
        onPointerUp={(e) => {
          if (activePointerId.current !== e.pointerId) return;
          resetPad();
        }}
        onPointerCancel={resetPad}
        aria-label="Movement joystick"
        className="pointer-events-auto relative w-32 h-32 rounded-full flex items-center justify-center select-none"
        style={{
          touchAction: 'none',
          background: 'radial-gradient(circle, rgba(64, 45, 30, 0.92) 0%, rgba(36, 23, 14, 0.94) 100%)',
          border: '3px solid #D9B786',
          boxShadow: '0 6px 18px rgba(0,0,0,0.48), inset 0 2px 6px rgba(255,235,200,0.18)',
        }}
      >
        {/* 4 Directional Indicators */}
        <span className="absolute top-2.5 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-b-[9px] border-b-[#F6E3C5]/85 pointer-events-none" />
        <span className="absolute bottom-2.5 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[9px] border-t-[#F6E3C5]/85 pointer-events-none" />
        <span className="absolute left-2.5 top-1/2 -translate-y-1/2 w-0 h-0 border-t-[6px] border-t-transparent border-b-[6px] border-b-transparent border-r-[9px] border-r-[#F6E3C5]/85 pointer-events-none" />
        <span className="absolute right-2.5 top-1/2 -translate-y-1/2 w-0 h-0 border-t-[6px] border-t-transparent border-b-[6px] border-b-transparent border-l-[9px] border-l-[#F6E3C5]/85 pointer-events-none" />

        {/* Thumb Knob */}
        <div
          className="w-12 h-12 rounded-full pointer-events-none"
          style={{
            transform: `translate3d(${knobOffset.x}px, ${knobOffset.y}px, 0)`,
            background: 'linear-gradient(180deg, #5B3B24 0%, #382213 100%)',
            border: '2px solid #E5C28E',
            boxShadow: '0 4px 10px rgba(0,0,0,0.5)',
          }}
        />
      </div>

      {/* Right: Tap-to-Interact & E Action Buttons */}
      <div className="pointer-events-auto flex flex-col items-end gap-2.5">
        {canInteract && interactLabel && (
          <div
            className="px-3 py-1 rounded-lg text-xs font-bold whitespace-nowrap shadow-md"
            style={{
              background: 'rgba(46, 28, 16, 0.94)',
              border: '1.5px solid #F5B841',
              color: '#F6E3C5',
            }}
          >
            {interactLabel}
          </div>
        )}
        <div className="flex items-end gap-3">
          <button
            type="button"
            onClick={onInteractPress}
            aria-label="Interact with object"
            className="w-14 h-14 rounded-full flex items-center justify-center font-extrabold text-lg cursor-pointer active:scale-95 transition-transform"
            style={{
              background: canInteract
                ? 'linear-gradient(180deg, #DA963D 0%, #A9651B 100%)'
                : 'radial-gradient(circle, rgba(64, 45, 30, 0.92) 0%, rgba(36, 23, 14, 0.94) 100%)',
              border: `2.5px solid ${canInteract ? '#FEF08A' : '#D9B786'}`,
              color: '#FFFDF7',
              boxShadow: '0 6px 14px rgba(0,0,0,0.45)',
            }}
          >
            E
          </button>
          <button
            type="button"
            onClick={onInteractPress}
            aria-label="Tap to interact"
            className="w-16 h-16 -translate-y-4 rounded-full flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
            style={{
              background: canInteract
                ? 'linear-gradient(180deg, #6CA331 0%, #48741B 100%)'
                : 'radial-gradient(circle, rgba(64, 45, 30, 0.92) 0%, rgba(36, 23, 14, 0.94) 100%)',
              border: `2.5px solid ${canInteract ? '#D9F99D' : '#D9B786'}`,
              color: '#FFFDF7',
              boxShadow: '0 6px 16px rgba(0,0,0,0.48)',
            }}
          >
            <Hand className="w-7 h-7" />
          </button>
        </div>
      </div>
    </div>
  );
};
