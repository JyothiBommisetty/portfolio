export type AppId =
  | 'portfolio'
  | 'vscode'
  | 'terminal'
  | 'linux'
  | 'links'
  | 'resume';

export interface WindowState {
  id: AppId;
  title: string;
  icon: string;
  isOpen: boolean;
  isMinimized: boolean;
  isMaximized: boolean;
  position: { x: number; y: number };
  size: { width: number; height: number };
  minSize: { width: number; height: number };
  zIndex: number;
  initialPath?: string;
}

export interface AppMetadata {
  id: AppId;
  title: string;
  iconName: string;
  description: string;
  defaultSize: { width: number; height: number };
  defaultPosition: { x: number; y: number };
}
