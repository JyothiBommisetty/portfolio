import React from 'react';
import { motion } from 'framer-motion';
import { useWindowManager, APP_REGISTRY } from '../../context/WindowManagerContext';
import { AppId } from '../../types/os';
import {
  FolderHeart,
  Code2,
  Terminal,
  Cpu,
  Compass,
  Sparkles,
  FileText,
  Trash2,
  Flame,
  LucideIcon,
} from 'lucide-react';

const ICON_MAP: Record<string, LucideIcon> = {
  FolderHeart,
  Code2,
  Terminal,
  Cpu,
  Compass,
  Sparkles,
  FileText,
  Flame,
};

const DOCK_ORDER: AppId[] = [
  'portfolio',
  'vscode',
  'terminal',
  'linux',
  'links',
  'resume',
];

export const Dock: React.FC = () => {
  const { windows, activeAppId, openApp, focusApp, minimizeApp } = useWindowManager();

  const handleDockClick = (id: AppId) => {
    const win = windows[id];
    if (!win.isOpen) {
      openApp(id);
    } else if (win.isMinimized) {
      focusApp(id);
    } else if (activeAppId === id) {
      minimizeApp(id);
    } else {
      focusApp(id);
    }
  };

  return (
    <div className="fixed bottom-3 left-1/2 -translate-x-1/2 z-50 select-none">
      <motion.nav
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: 'spring', damping: 20, stiffness: 260 }}
        className="glass-dock px-3 py-2 rounded-2xl flex items-center gap-2 border border-pink-200/80 shadow-2xl"
      >
        {DOCK_ORDER.map((id) => {
          const meta = APP_REGISTRY[id];
          const win = windows[id];
          const Icon = ICON_MAP[meta.iconName] || FolderHeart;
          const isOpen = win?.isOpen;
          const isActive = activeAppId === id && isOpen && !win.isMinimized;

          return (
            <div key={id} className="relative flex flex-col items-center group">
              {/* Tooltip on hover */}
              <div className="absolute -top-9 px-2 py-1 rounded-md bg-pink-950/90 text-white text-[10px] font-medium tracking-tight whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-150 shadow-md">
                {meta.title}
              </div>

              {/* Dock Icon Button */}
              <motion.button
                whileHover={{ scale: 1.18, y: -4 }}
                whileTap={{ scale: 0.94 }}
                onClick={() => handleDockClick(id)}
                className={`w-11 h-11 rounded-xl flex items-center justify-center transition-all duration-150 relative cursor-pointer
                  ${isActive
                    ? 'bg-gradient-to-b from-white to-pink-100 shadow-[0_4px_12px_rgba(244,114,182,0.4)] ring-2 ring-pink-400'
                    : 'bg-white/90 hover:bg-white shadow-[0_2px_8px_rgba(244,114,182,0.2)] hover:shadow-[0_4px_14px_rgba(244,114,182,0.3)]'
                  }
                `}
                title={meta.title}
              >
                <Icon
                  className={`w-5 h-5 transition-colors ${
                    isActive
                      ? 'text-pink-600'
                      : id === 'links'
                      ? 'text-orange-500 group-hover:text-orange-700'
                      : 'text-pink-700 group-hover:text-pink-900'
                  }`}
                />
              </motion.button>

              {/* Active / Open Dot indicator */}
              <div className="h-1 flex items-center justify-center mt-1">
                {isOpen && (
                  <span
                    className={`w-1.5 h-1.5 rounded-full transition-all duration-200 ${
                      isActive ? 'bg-pink-600 w-3' : 'bg-pink-400'
                    }`}
                  />
                )}
              </div>
            </div>
          );
        })}

        {/* Separator */}
        <div className="w-[1px] h-7 bg-pink-200 mx-1" />

        {/* Trash can icon (retro aesthetic touch from video) */}
        <div className="relative flex flex-col items-center group">
          <div className="absolute -top-9 px-2 py-1 rounded-md bg-pink-950/90 text-white text-[10px] font-medium tracking-tight whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-150 shadow-md">
            Bin (Empty)
          </div>
          <motion.div
            whileHover={{ scale: 1.15, y: -2 }}
            className="w-11 h-11 rounded-xl bg-white/70 hover:bg-white/90 flex items-center justify-center cursor-default shadow-sm"
          >
            <Trash2 className="w-5 h-5 text-pink-400" />
          </motion.div>
          <div className="h-1 mt-1" />
        </div>
      </motion.nav>
    </div>
  );
};
