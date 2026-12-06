import React from 'react';
import { AppMetadata } from '../../types/os';
import { useWindowManager } from '../../context/WindowManagerContext';
import {
  FolderHeart,
  Code2,
  Terminal,
  Cpu,
  Compass,
  Sparkles,
  FileText,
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

interface DesktopIconProps {
  app: AppMetadata;
}

export const DesktopIcon: React.FC<DesktopIconProps> = ({ app }) => {
  const { openApp, activeAppId, windows } = useWindowManager();
  const IconComponent = ICON_MAP[app.iconName] || FolderHeart;

  const isOpen = windows[app.id]?.isOpen && !windows[app.id]?.isMinimized;
  const isMinimized = windows[app.id]?.isOpen && windows[app.id]?.isMinimized;
  const isActive = activeAppId === app.id;

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.detail > 0 && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const icon = e.currentTarget.firstElementChild;
      icon?.getAnimations().filter(animation => animation.id === 'sidebar-click').forEach(animation => animation.cancel());
      icon?.animate(
        [{ transform: 'scale(.94)' }, { transform: 'translateY(-3px)' }, { transform: 'translateY(0)' }],
        { id: 'sidebar-click', duration: 220, easing: 'ease-out' }
      );
    }
    openApp(app.id);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`group flex flex-col items-center justify-center p-2 rounded-xl transition-all duration-150 w-20 text-center cursor-pointer select-none
        ${isActive ? 'bg-pink-300/35 ring-1 ring-pink-400/50 shadow-xs' : 'hover:bg-white/40'}
      `}
      title={app.description}
    >
      {/* Icon Graphic Container */}
      <div className="relative w-12 h-12 rounded-2xl bg-gradient-to-b from-white/95 to-pink-50/90 shadow-[0_4px_12px_rgba(244,114,182,0.22)] border border-pink-200/80 flex items-center justify-center group-hover:scale-105 group-hover:shadow-[0_6px_16px_rgba(244,114,182,0.32)] transition-transform duration-150">
        {app.id === 'links' ? (
          <img src="/images/firefox-browser.png" alt="" width="32" height="32" />
        ) : (
          <IconComponent className="w-6 h-6 text-pink-600 group-hover:text-[#be123c]" />
        )}

        {/* Status indicator dot: green when open, yellow when minimized */}
        {(isOpen || isMinimized) && app.id !== 'portfolio' && (
          <span className={`absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full ring-2 ring-white ${isMinimized ? 'bg-[#ffbd2e] animate-pulse' : 'bg-[#be123c] animate-pulse'}`} />
        )}
      </div>

      {/* Label */}
      <span className="mt-1.5 text-[11px] font-semibold text-pink-950 tracking-tight leading-tight px-1 py-0.5 rounded shadow-2xs bg-white/70 backdrop-blur-xs border border-pink-100/60 max-w-full truncate group-hover:bg-white/90">
        {app.id === 'portfolio' ? 'My Workstation' : app.id === 'vscode' ? 'VS Code' : app.id === 'linux' ? 'Linux' : app.id === 'links' ? 'Firefox' : app.id === 'resume' ? 'Resume' : app.title.split('—')[0].trim()}
      </span>
    </button>
  );
};
