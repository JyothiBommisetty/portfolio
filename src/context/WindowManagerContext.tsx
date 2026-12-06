import React, { createContext, useContext, useState } from 'react';
import { AppId, WindowState, AppMetadata } from '../types/os';

export const APP_REGISTRY: Record<AppId, AppMetadata> = {
  portfolio: {
    id: 'portfolio',
    title: "Jyothi's Workstation",
    iconName: 'FolderHeart',
    description: 'Personal profile, projects, and education',
    defaultSize: { width: 960, height: 680 },
    defaultPosition: { x: 120, y: 50 },
  },
  vscode: {
    id: 'vscode',
    title: 'VS Code — JYOTHI-WORKSPACE',
    iconName: 'Code2',
    description: 'Explore codebases, files, and project architectures',
    defaultSize: { width: 940, height: 620 },
    defaultPosition: { x: 140, y: 60 },
  },
  terminal: {
    id: 'terminal',
    title: 'jyothi@workstation: ~',
    iconName: 'Terminal',
    description: 'Interactive command line terminal',
    defaultSize: { width: 740, height: 500 },
    defaultPosition: { x: 200, y: 90 },
  },
  linux: {
    id: 'linux',
    title: 'Linux Contributions',
    iconName: 'Cpu',
    description: 'Kernel patches, PRs, and subsystem work',
    defaultSize: { width: 860, height: 580 },
    defaultPosition: { x: 160, y: 70 },
  },
  links: {
    id: 'links',
    title: 'Firefox — Start Page',
    iconName: 'Flame',
    description: 'Firefox browser: GitHub, LinkedIn, Email, and quick web links',
    defaultSize: { width: 880, height: 580 },
    defaultPosition: { x: 150, y: 65 },
  },
  resume: {
    id: 'resume',
    title: "Jyothi's Resume",
    iconName: 'FileText',
    description: 'Curriculum Vitae and download viewer',
    defaultSize: { width: 880, height: 680 },
    defaultPosition: { x: 150, y: 50 },
  },
};

interface WindowManagerContextType {
  windows: Record<AppId, WindowState>;
  activeAppId: AppId | null;
  openApp: (id: AppId, initialPath?: string) => void;
  closeApp: (id: AppId) => void;
  minimizeApp: (id: AppId) => void;
  maximizeApp: (id: AppId) => void;
  focusApp: (id: AppId) => void;
  updatePosition: (id: AppId, pos: { x: number; y: number }) => void;
  updateSize: (id: AppId, size: { width: number; height: number }) => void;
}

const WindowManagerContext = createContext<WindowManagerContextType | null>(null);

export const WindowManagerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [zIndexCounter, setZIndexCounter] = useState(30);
  const [activeAppId, setActiveAppId] = useState<AppId | null>('portfolio');

  // Portfolio is always fixed on the desk; other apps start closed and pop up as tabs/windows
  const [windows, setWindows] = useState<Record<AppId, WindowState>>(() => {
    const initial: Partial<Record<AppId, WindowState>> = {};
    (Object.keys(APP_REGISTRY) as AppId[]).forEach((id) => {
      const meta = APP_REGISTRY[id];
      const isPortfolio = id === 'portfolio';
      initial[id] = {
        id,
        title: meta.title,
        icon: meta.iconName,
        isOpen: isPortfolio,
        isMinimized: false,
        isMaximized: false,
        position: meta.defaultPosition,
        size: meta.defaultSize,
        minSize: { width: 420, height: 320 },
        zIndex: isPortfolio ? 10 : 31,
      };
    });
    return initial as Record<AppId, WindowState>;
  });

  const focusApp = (id: AppId) => {
    setActiveAppId(id);
    if (id !== 'portfolio') {
      setZIndexCounter((prev) => {
        const nextZ = prev + 1;
        setWindows((w) => ({
          ...w,
          [id]: {
            ...w[id],
            isMinimized: false,
            zIndex: nextZ,
          },
        }));
        return nextZ;
      });
    }
  };

  const openApp = (id: AppId, initialPath?: string) => {
    if (id === 'portfolio') {
      setActiveAppId('portfolio');
      const container = document.getElementById('portfolio-scroll-container');
      if (container) {
        container.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }

    setWindows((prev) => {
      const win = prev[id];
      const nextZ = zIndexCounter + 1;
      setZIndexCounter(nextZ);
      setActiveAppId(id);
      return {
        ...prev,
        [id]: {
          ...win,
          isOpen: true,
          isMinimized: false,   // ← restore from minimized state
          zIndex: nextZ,
          initialPath: initialPath || win.initialPath,
        },
      };
    });
  };

  const closeApp = (id: AppId) => {
    if (id === 'portfolio') return; // Portfolio is fixed on desk

    setWindows((prev) => ({
      ...prev,
      [id]: {
        ...prev[id],
        isOpen: false,
        isMinimized: false,
      },
    }));

    setActiveAppId((currentActive) => {
      if (currentActive !== id) return currentActive;
      const remainingOpen = (Object.keys(windows) as AppId[])
        .filter((k) => k !== id && k !== 'portfolio' && windows[k].isOpen && !windows[k].isMinimized)
        .sort((a, b) => windows[b].zIndex - windows[a].zIndex);
      return remainingOpen.length > 0 ? remainingOpen[0] : 'portfolio';
    });
  };

  const minimizeApp = (id: AppId) => {
    if (id === 'portfolio') return;

    setWindows((prev) => ({
      ...prev,
      [id]: {
        ...prev[id],
        isMinimized: true,
      },
    }));

    setActiveAppId((currentActive) => {
      if (currentActive !== id) return currentActive;
      const remainingOpen = (Object.keys(windows) as AppId[])
        .filter((k) => k !== id && k !== 'portfolio' && windows[k].isOpen && !windows[k].isMinimized)
        .sort((a, b) => windows[b].zIndex - windows[a].zIndex);
      return remainingOpen.length > 0 ? remainingOpen[0] : 'portfolio';
    });
  };

  const maximizeApp = (id: AppId) => {
    setWindows((prev) => ({
      ...prev,
      [id]: {
        ...prev[id],
        isMaximized: !prev[id].isMaximized,
      },
    }));
    focusApp(id);
  };

  const updatePosition = (id: AppId, pos: { x: number; y: number }) => {
    setWindows((prev) => ({
      ...prev,
      [id]: {
        ...prev[id],
        position: pos,
      },
    }));
  };

  const updateSize = (id: AppId, size: { width: number; height: number }) => {
    setWindows((prev) => ({
      ...prev,
      [id]: {
        ...prev[id],
        size,
      },
    }));
  };

  return (
    <WindowManagerContext.Provider
      value={{
        windows,
        activeAppId,
        openApp,
        closeApp,
        minimizeApp,
        maximizeApp,
        focusApp,
        updatePosition,
        updateSize,
      }}
    >
      {children}
    </WindowManagerContext.Provider>
  );
};

export const useWindowManager = () => {
  const ctx = useContext(WindowManagerContext);
  if (!ctx) {
    throw new Error('useWindowManager must be used within WindowManagerProvider');
  }
  return ctx;
};
