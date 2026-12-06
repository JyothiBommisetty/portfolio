import React, { useRef, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useWindowManager } from '../../context/WindowManagerContext';
import { AppId } from '../../types/os';
import { ExternalLink } from 'lucide-react';

interface WindowFrameProps {
  id: AppId;
  children: React.ReactNode;
  subtitle?: string;
  githubUrl?: string;
}

export const WindowFrame: React.FC<WindowFrameProps> = ({
  id,
  children,
  subtitle,
  githubUrl,
}) => {
  const {
    windows,
    activeAppId,
    closeApp,
    minimizeApp,
    maximizeApp,
    focusApp,
    updatePosition,
  } = useWindowManager();

  const win = windows[id];
  const isActive = activeAppId === id;
  const [isMobile, setIsMobile] = useState(false);
  const dragConstraintsRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Portfolio is the fixed background window; don't render it as a floating frame
  if (id === 'portfolio') {
    return null;
  }

  if (!win || !win.isOpen || win.isMinimized) {
    return null;
  }

  // Mobile layout: full screen below topbar
  if (isMobile) {
    return (
      <div
        className="fixed inset-x-0 top-7 bottom-0 z-50 bg-white/95 flex flex-col shadow-2xl overflow-hidden border-t-2 border-pink-400"
        onClick={() => focusApp(id)}
        style={{ zIndex: win.zIndex }}
      >
        {/* Mobile Header Bar with Mac style traffic lights */}
        <div className="relative z-30 h-10 bg-gradient-to-r from-pink-200 via-pink-100 to-pink-200 border-b border-pink-300 px-3 flex items-center justify-between select-none">
          {/* Mac Red Yellow Green Controls */}
          <div
            className="relative z-40 flex items-center gap-2 cursor-default"
            onPointerDown={(e) => e.stopPropagation()}
            onMouseDown={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                closeApp(id);
              }}
              onPointerDown={(e) => e.stopPropagation()}
              onMouseDown={(e) => e.stopPropagation()}
              className="w-3.5 h-3.5 rounded-full bg-[#ff5f56] border border-[#e0443e] cursor-pointer"
              title="Close"
            />
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                minimizeApp(id);
              }}
              onPointerDown={(e) => e.stopPropagation()}
              onMouseDown={(e) => e.stopPropagation()}
              className="w-3.5 h-3.5 rounded-full bg-[#ffbd2e] border border-[#dea123] cursor-pointer"
              title="Minimize"
            />
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                maximizeApp(id);
              }}
              onPointerDown={(e) => e.stopPropagation()}
              onMouseDown={(e) => e.stopPropagation()}
              className="w-3.5 h-3.5 rounded-full bg-[#27c93f] border border-[#1aab29] cursor-pointer"
              title="Maximize"
            />
          </div>

          <div className="flex items-center gap-2 truncate">
            <span className="text-xs font-bold text-pink-950 truncate">{win.title}</span>
          </div>

          <div className="w-12" />
        </div>

        {/* Content */}
        <div
          className="flex-1 overflow-auto bg-[#faf8f9] relative isolate"
          style={{ transform: 'translate3d(0, 0, 0)' }}
        >
          {children}
        </div>
      </div>
    );
  }

  // Desktop popup tab/window with authentic Mac Red Yellow Green buttons
  return (
    <div
      ref={dragConstraintsRef}
      className="fixed inset-0 pointer-events-none z-40"
      style={{ zIndex: win.zIndex }}
    >
      <AnimatePresence>
        <motion.div
          key={id}
          initial={{ opacity: 0, scale: 0.94, y: 20 }}
          animate={{
            opacity: 1,
            scale: 1,
            x: win.isMaximized ? 0 : win.position.x,
            y: win.isMaximized ? 0 : win.position.y,
            width: win.isMaximized ? '100vw' : win.size.width,
            height: win.isMaximized ? 'calc(100vh - 28px)' : win.size.height,
            top: win.isMaximized ? 28 : 0,
            left: win.isMaximized ? 0 : 0,
          }}
          exit={{ opacity: 0, scale: 0.9, y: 15, transition: { duration: 0.15 } }}
          transition={{ type: 'spring', damping: 25, stiffness: 320 }}
          drag={!win.isMaximized}
          dragMomentum={false}
          onDragEnd={(_, info) => {
            updatePosition(id, {
              x: Math.max(10, Math.min(window.innerWidth - 100, win.position.x + info.offset.x)),
              y: Math.max(35, Math.min(window.innerHeight - 100, win.position.y + info.offset.y)),
            });
          }}
          onMouseDown={() => focusApp(id)}
          className={`pointer-events-auto absolute flex flex-col rounded-2xl overflow-hidden shadow-[0_25px_60px_rgba(0,0,0,0.35)] border-2 transition-shadow duration-150
            ${isActive
              ? 'border-pink-300 ring-2 ring-pink-400/40 shadow-[0_30px_70px_rgba(244,114,182,0.4)]'
              : 'border-pink-200/80 opacity-95'
            }
          `}
          style={{
            backgroundColor: id === 'terminal' ? '#18121e' : '#fffdfd',
          }}
        >
          {/* Title Bar with Mac traffic lights on the left */}
          <div
            onDoubleClick={() => maximizeApp(id)}
            className={`relative z-30 h-9 px-3 flex items-center justify-between select-none cursor-move transition-colors
              ${isActive
                ? 'bg-gradient-to-r from-pink-200 via-pink-100 to-pink-200 border-b border-pink-300'
                : 'bg-gradient-to-r from-pink-100/90 via-pink-50 to-pink-100/90 border-b border-pink-200'
              }
            `}
          >
            {/* Mac Red Yellow Green Window Controls */}
            <div
              className="relative z-40 flex items-center gap-2 group/dots cursor-default"
              onPointerDown={(e) => e.stopPropagation()}
              onMouseDown={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  closeApp(id);
                }}
                onPointerDown={(e) => e.stopPropagation()}
                onMouseDown={(e) => e.stopPropagation()}
                className="w-3.5 h-3.5 rounded-full bg-[#ff5f56] hover:brightness-90 border border-[#e0443e] flex items-center justify-center cursor-pointer transition-transform hover:scale-110 active:scale-95"
                title="Close"
              >
                <span className="opacity-0 group-hover/dots:opacity-100 text-[8px] font-bold text-black/60 leading-none">×</span>
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  minimizeApp(id);
                }}
                onPointerDown={(e) => e.stopPropagation()}
                onMouseDown={(e) => e.stopPropagation()}
                className="w-3.5 h-3.5 rounded-full bg-[#ffbd2e] hover:brightness-90 border border-[#dea123] flex items-center justify-center cursor-pointer transition-transform hover:scale-110 active:scale-95"
                title="Minimize"
              >
                <span className="opacity-0 group-hover/dots:opacity-100 text-[8px] font-bold text-black/60 leading-none">−</span>
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  maximizeApp(id);
                }}
                onPointerDown={(e) => e.stopPropagation()}
                onMouseDown={(e) => e.stopPropagation()}
                className="w-3.5 h-3.5 rounded-full bg-[#27c93f] hover:brightness-90 border border-[#1aab29] flex items-center justify-center cursor-pointer transition-transform hover:scale-110 active:scale-95"
                title={win.isMaximized ? 'Restore' : 'Maximize'}
              >
                <span className="opacity-0 group-hover/dots:opacity-100 text-[8px] font-bold text-black/60 leading-none">+</span>
              </button>
            </div>

            {/* Title & Path */}
            <div className="flex items-center gap-2 overflow-hidden mx-3 pointer-events-none">
              <span className="text-xs font-bold text-pink-950 truncate tracking-tight">
                {win.title}
              </span>
              {subtitle && (
                <span className="text-[11px] text-pink-700/80 font-mono truncate hidden sm:inline">
                  — {subtitle}
                </span>
              )}
            </div>

            {/* GitHub link if available */}
            <div className="flex items-center gap-1.5 flex-shrink-0">
              {githubUrl && (
                <a
                  href={githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  onPointerDown={(e) => e.stopPropagation()}
                  onMouseDown={(e) => e.stopPropagation()}
                  className="hidden sm:inline-flex items-center gap-1 px-2.5 py-0.5 text-[10px] font-semibold text-pink-800 bg-white/80 hover:bg-white rounded-md border border-pink-200 transition-colors shadow-2xs cursor-pointer"
                >
                  <ExternalLink className="w-2.5 h-2.5" />
                  GitHub
                </a>
              )}
            </div>
          </div>

          {/* Window Body */}
          <div
            className="flex-1 overflow-hidden relative flex flex-col isolate"
            style={{ transform: 'translate3d(0, 0, 0)' }}
          >
            {children}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
